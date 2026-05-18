from django.db import transaction

from common.services.emr_service import EMRService


class PatientService:
    @staticmethod
    @transaction.atomic
    def create_patient(data: dict, registered_by=None):
        from apps.patients.models import Patient

        patient = Patient.objects.create(**data, registered_by=registered_by)
        EMRService.ensure_emr_for_patient(patient, created_by=registered_by)
        return patient

    @staticmethod
    @transaction.atomic
    def update_patient(patient, data: dict):
        for field, value in data.items():
            setattr(patient, field, value)
        patient.save()
        return patient

    @staticmethod
    @transaction.atomic
    def deactivate_patient(patient):
        patient.is_active = False
        patient.save(update_fields=["is_active", "updated_at"])
        return patient
