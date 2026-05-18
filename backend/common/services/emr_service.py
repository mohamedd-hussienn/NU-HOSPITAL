from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError


class EMRService:
    @staticmethod
    @transaction.atomic
    def ensure_emr_for_patient(patient, created_by=None):
        from apps.clinic.models import EMR

        emr, created = EMR.objects.get_or_create(
            patient=patient,
            defaults={"updated_by": created_by, "last_reviewed_at": timezone.now()},
        )
        if created:
            EMRService.add_clinical_event(
                emr=emr,
                event_type="emr_update",
                title="EMR opened",
                summary="Initial electronic medical record created during patient registration.",
                source_app="clinic",
                recorded_by=created_by,
            )
        return emr

    @staticmethod
    @transaction.atomic
    def update_emr(emr, data: dict, updated_by=None):
        if "patient" in data and data["patient"].id != emr.patient_id:
            raise ValidationError({"patient": "An EMR cannot be reassigned to another patient."})
        for field, value in data.items():
            setattr(emr, field, value)
        emr.updated_by = updated_by
        emr.last_reviewed_at = timezone.now()
        emr.save()
        EMRService.add_clinical_event(
            emr=emr,
            event_type="emr_update",
            title="EMR profile updated",
            summary="Long-term health profile reviewed and updated.",
            source_app="clinic",
            recorded_by=updated_by,
        )
        return emr

    @staticmethod
    @transaction.atomic
    def create_emr(data: dict, created_by=None):
        from apps.clinic.models import EMR

        emr = EMR.objects.create(**data, updated_by=created_by, last_reviewed_at=timezone.now())
        EMRService.add_clinical_event(
            emr=emr,
            event_type="emr_update",
            title="EMR opened",
            summary="Electronic medical record created.",
            source_app="clinic",
            recorded_by=created_by,
        )
        return emr

    @staticmethod
    @transaction.atomic
    def add_clinical_event(
        emr,
        event_type: str,
        title: str,
        summary: str = "",
        source_app: str = "",
        source_object_id=None,
        occurred_at=None,
        recorded_by=None,
    ):
        from apps.clinic.models import EMRClinicalEvent

        return EMRClinicalEvent.objects.create(
            emr=emr,
            event_type=event_type,
            title=title,
            summary=summary,
            source_app=source_app,
            source_object_id=source_object_id,
            occurred_at=occurred_at or timezone.now(),
            recorded_by=recorded_by,
        )

    @staticmethod
    @transaction.atomic
    def create_clinical_event(data: dict, recorded_by=None):
        return EMRService.add_clinical_event(recorded_by=recorded_by, **data)

    @staticmethod
    @transaction.atomic
    def update_clinical_event(event, data: dict):
        for field, value in data.items():
            setattr(event, field, value)
        event.save()
        return event
