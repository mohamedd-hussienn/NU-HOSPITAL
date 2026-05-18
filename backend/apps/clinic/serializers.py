from rest_framework import serializers

from .models import (
    Appointment,
    DoctorProfile,
    EMR,
    EMRClinicalEvent,
    Prescription,
    PrescriptionItem,
    TreatmentRecord,
)


class DoctorProfileSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    specialty_display = serializers.CharField(source="get_specialty_display", read_only=True)

    class Meta:
        model = DoctorProfile
        fields = [
            "id",
            "user",
            "doctor_name",
            "email",
            "license_number",
            "specialty",
            "specialty_display",
            "department",
            "room_number",
            "consultation_fee",
            "accepting_new_patients",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "doctor_name", "email", "created_at", "updated_at"]


class EMRSerializer(serializers.ModelSerializer):
    patient_mrn = serializers.CharField(source="patient.medical_record_number", read_only=True)
    patient_name = serializers.SerializerMethodField()
    primary_physician_name = serializers.CharField(source="primary_physician.user.full_name", read_only=True)

    class Meta:
        model = EMR
        fields = [
            "id",
            "patient",
            "patient_mrn",
            "patient_name",
            "primary_physician",
            "primary_physician_name",
            "chronic_diseases",
            "allergies",
            "ongoing_conditions",
            "past_diagnoses_summary",
            "medical_history",
            "surgical_history",
            "family_history",
            "social_history",
            "current_medications",
            "immunizations",
            "risk_factors",
            "last_reviewed_at",
            "updated_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "patient_mrn",
            "patient_name",
            "primary_physician_name",
            "updated_by",
            "created_at",
            "updated_at",
        ]

    def get_patient_name(self, obj: EMR) -> str:
        return f"{obj.patient.first_name} {obj.patient.last_name}".strip()


class EMRClinicalEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = EMRClinicalEvent
        fields = [
            "id",
            "emr",
            "event_type",
            "title",
            "summary",
            "source_app",
            "source_object_id",
            "occurred_at",
            "recorded_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "recorded_by", "created_at", "updated_at"]


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.CharField(source="doctor.user.full_name", read_only=True)

    class Meta:
        model = Appointment
        fields = [
            "id",
            "patient",
            "patient_name",
            "doctor",
            "doctor_name",
            "scheduled_start",
            "scheduled_end",
            "reason",
            "status",
            "notes",
            "booked_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "patient_name", "doctor_name", "booked_by", "created_at", "updated_at"]

    def get_patient_name(self, obj: Appointment) -> str:
        return f"{obj.patient.first_name} {obj.patient.last_name}".strip()


class TreatmentRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.CharField(source="doctor.user.full_name", read_only=True)

    class Meta:
        model = TreatmentRecord
        fields = [
            "id",
            "patient",
            "patient_name",
            "emr",
            "doctor",
            "doctor_name",
            "appointment",
            "visit_datetime",
            "chief_complaint",
            "symptoms",
            "diagnosis_summary",
            "diagnosis_codes",
            "procedures_performed",
            "vitals",
            "doctor_notes",
            "treatment_plan",
            "follow_up_required",
            "follow_up_date",
            "status",
            "signed_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "patient_name",
            "emr",
            "doctor_name",
            "signed_at",
            "created_at",
            "updated_at",
        ]

    def get_patient_name(self, obj: TreatmentRecord) -> str:
        return f"{obj.patient.first_name} {obj.patient.last_name}".strip()


class PrescriptionItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrescriptionItem
        fields = [
            "id",
            "medication_name",
            "generic_name",
            "strength",
            "dosage",
            "route",
            "frequency",
            "duration_days",
            "quantity",
            "instructions",
            "substitution_allowed",
            "refills",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class PrescriptionSerializer(serializers.ModelSerializer):
    items = PrescriptionItemSerializer(many=True, required=False)
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.CharField(source="doctor.user.full_name", read_only=True)

    class Meta:
        model = Prescription
        fields = [
            "id",
            "treatment_record",
            "patient",
            "patient_name",
            "doctor",
            "doctor_name",
            "issued_at",
            "status",
            "diagnosis_context",
            "notes",
            "items",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "patient",
            "patient_name",
            "doctor",
            "doctor_name",
            "status",
            "created_at",
            "updated_at",
        ]

    def get_patient_name(self, obj: Prescription) -> str:
        return f"{obj.patient.first_name} {obj.patient.last_name}".strip()
