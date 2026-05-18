from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from common.permissions import Roles
from common.services.emr_service import EMRService


class ClinicService:
    @staticmethod
    @transaction.atomic
    def create_doctor_profile(data: dict):
        user = data["user"]
        if user.role != Roles.DOCTOR:
            raise ValidationError({"user": "Doctor profile can only be created for users with doctor role."})
        from apps.clinic.models import DoctorProfile

        return DoctorProfile.objects.create(**data)

    @staticmethod
    @transaction.atomic
    def update_doctor_profile(profile, data: dict):
        if "user" in data and data["user"].role != Roles.DOCTOR:
            raise ValidationError({"user": "Doctor profile can only be assigned to a doctor user."})
        for field, value in data.items():
            setattr(profile, field, value)
        profile.save()
        return profile

    @staticmethod
    @transaction.atomic
    def book_appointment(data: dict, actor=None):
        from apps.clinic.models import Appointment

        ClinicService._ensure_patient_can_act_on_patient(data["patient"], actor)
        ClinicService._validate_appointment_window(data)
        appointment = Appointment.objects.create(**data, booked_by=actor)
        return appointment

    @staticmethod
    @transaction.atomic
    def update_appointment(appointment, data: dict, actor=None):
        if actor and getattr(actor, "role", None) == Roles.PATIENT:
            if "patient" in data and data["patient"].user_id != actor.id:
                raise PermissionDenied("Patients can only manage their own appointments.")
            allowed = {"status", "notes"}
            if any(field not in allowed for field in data):
                raise PermissionDenied("Patients can only cancel or annotate their own appointments.")
            if data.get("status") not in {None, "cancelled"}:
                raise PermissionDenied("Patients cannot move clinical appointment states forward.")
        proposed = {
            "patient": data.get("patient", appointment.patient),
            "doctor": data.get("doctor", appointment.doctor),
            "scheduled_start": data.get("scheduled_start", appointment.scheduled_start),
            "scheduled_end": data.get("scheduled_end", appointment.scheduled_end),
        }
        ClinicService._validate_appointment_window(proposed, exclude_id=appointment.id)
        for field, value in data.items():
            setattr(appointment, field, value)
        appointment.save()
        return appointment

    @staticmethod
    @transaction.atomic
    def create_treatment_record(data: dict, actor=None):
        from apps.clinic.models import Appointment, TreatmentRecord

        patient = data["patient"]
        doctor = data["doctor"]
        appointment = data.get("appointment")
        if actor and actor.role == Roles.DOCTOR and doctor.user_id != actor.id:
            raise PermissionDenied("Doctors can only create treatment records under their own profile.")
        if appointment:
            if appointment.patient_id != patient.id or appointment.doctor_id != doctor.id:
                raise ValidationError({"appointment": "Appointment patient and doctor must match the treatment."})
        emr = EMRService.ensure_emr_for_patient(patient, created_by=actor)
        if data.get("status") == TreatmentRecord.Status.SIGNED and not data.get("signed_at"):
            data["signed_at"] = timezone.now()
        record = TreatmentRecord.objects.create(**data, emr=emr)
        if appointment and appointment.status != Appointment.Status.COMPLETED:
            appointment.status = Appointment.Status.COMPLETED
            appointment.save(update_fields=["status", "updated_at"])
        if record.status == TreatmentRecord.Status.SIGNED:
            ClinicService._record_signed_treatment_event(record, actor)
        return record

    @staticmethod
    @transaction.atomic
    def update_treatment_record(record, data: dict, actor=None):
        immutable_fields = {"patient", "emr", "doctor", "appointment"}
        for field in data:
            if field in immutable_fields:
                raise ValidationError({field: "Treatment record ownership fields cannot be changed."})
        previous_status = record.status
        for field, value in data.items():
            setattr(record, field, value)
        if record.status == "signed" and not record.signed_at:
            record.signed_at = timezone.now()
        record.save()
        if previous_status != "signed" and record.status == "signed":
            ClinicService._record_signed_treatment_event(record, actor)
        return record

    @staticmethod
    @transaction.atomic
    def sign_treatment_record(record, actor=None):
        if actor and actor.role == Roles.DOCTOR and record.doctor.user_id != actor.id:
            raise PermissionDenied("Doctors can only sign their own treatment records.")
        if record.status == "cancelled":
            raise ValidationError("Cancelled treatment records cannot be signed.")
        record.status = "signed"
        record.signed_at = timezone.now()
        record.save(update_fields=["status", "signed_at", "updated_at"])
        ClinicService._record_signed_treatment_event(record, actor)
        return record

    @staticmethod
    @transaction.atomic
    def create_prescription(data: dict, items_data: list[dict], actor=None):
        from apps.clinic.models import Prescription, PrescriptionItem, TreatmentRecord

        treatment = data["treatment_record"]
        if treatment.status not in {TreatmentRecord.Status.SIGNED, TreatmentRecord.Status.AMENDED}:
            raise ValidationError({"treatment_record": "Prescriptions can only be issued from a signed treatment record."})
        if actor and actor.role == Roles.DOCTOR and treatment.doctor.user_id != actor.id:
            raise PermissionDenied("Doctors can only prescribe from their own treatment records.")
        if not items_data:
            raise ValidationError({"items": "At least one medication item is required."})

        prescription = Prescription.objects.create(
            treatment_record=treatment,
            patient=treatment.patient,
            doctor=treatment.doctor,
            diagnosis_context=data.get("diagnosis_context") or treatment.diagnosis_summary,
            notes=data.get("notes", ""),
            issued_at=data.get("issued_at", timezone.now()),
            status=Prescription.Status.ISSUED,
        )
        for item in items_data:
            PrescriptionItem.objects.create(prescription=prescription, **item)
        EMRService.add_clinical_event(
            emr=treatment.emr,
            event_type="prescription",
            title="Prescription issued",
            summary=f"Prescription generated from treatment record {treatment.id}.",
            source_app="clinic",
            source_object_id=prescription.id,
            recorded_by=actor,
        )
        return prescription

    @staticmethod
    @transaction.atomic
    def update_prescription(prescription, data: dict, actor=None):
        allowed_fields = {"notes", "status"}
        for field in data:
            if field not in allowed_fields:
                raise ValidationError({field: "This field cannot be changed after prescription issuance."})
        for field, value in data.items():
            setattr(prescription, field, value)
        prescription.save()
        return prescription

    @staticmethod
    def _ensure_patient_can_act_on_patient(patient, actor):
        if actor and actor.role == Roles.PATIENT and patient.user_id != actor.id:
            raise PermissionDenied("Patients can only manage their own records.")

    @staticmethod
    def _validate_appointment_window(data: dict, exclude_id=None):
        from apps.clinic.models import Appointment

        start = data["scheduled_start"]
        end = data["scheduled_end"]
        doctor = data["doctor"]
        if end <= start:
            raise ValidationError({"scheduled_end": "Appointment end must be after start."})
        if start < timezone.now():
            raise ValidationError({"scheduled_start": "Appointment cannot be scheduled in the past."})
        overlapping = Appointment.objects.filter(
            doctor=doctor,
            scheduled_start__lt=end,
            scheduled_end__gt=start,
        ).exclude(status__in=[Appointment.Status.CANCELLED, Appointment.Status.NO_SHOW])
        if exclude_id:
            overlapping = overlapping.exclude(id=exclude_id)
        if overlapping.exists():
            raise ValidationError({"scheduled_start": "Doctor already has an appointment in this time window."})

    @staticmethod
    def _record_signed_treatment_event(record, actor=None):
        from apps.clinic.models import EMRClinicalEvent

        if EMRClinicalEvent.objects.filter(
            emr=record.emr,
            event_type="diagnosis",
            source_app="clinic",
            source_object_id=record.id,
        ).exists():
            return
        EMRService.add_clinical_event(
            emr=record.emr,
            event_type="diagnosis",
            title=record.chief_complaint,
            summary=record.diagnosis_summary,
            source_app="clinic",
            source_object_id=record.id,
            occurred_at=record.visit_datetime,
            recorded_by=actor,
        )
        # Create an invoice for the signed treatment if none exists yet
        try:
            from apps.payments.services import PaymentService
            from apps.payments.models import Invoice

            if not Invoice.objects.filter(description__icontains=str(record.id)).exists():
                PaymentService.create_invoice_for_treatment(record)
        except Exception:
            # Don't break clinical flow if payments subsystem fails; log in real app
            pass
