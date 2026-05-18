import uuid

from django.contrib.auth import get_user_model
from django.db import transaction

from common.services.patient_service import PatientService


User = get_user_model()


class AuthService:
    @staticmethod
    @transaction.atomic
    def create_user(data: dict):
        payload = data.copy()
        password = payload.pop("password")
        specialty = None
        if payload.get("role") == User.Roles.DOCTOR:
            from apps.clinic.models import DoctorProfile

            specialty = payload.pop("specialty", DoctorProfile.DentalSpecialties.GENERAL_DENTISTRY)
        else:
            payload.pop("specialty", None)

        user = User.objects.create_user(password=password, **payload)

        if specialty:
            from apps.clinic.models import DoctorProfile

            DoctorProfile.objects.create(
                user=user,
                license_number=f"DOC-{uuid.uuid4().hex[:12].upper()}",
                specialty=specialty,
                department="Dental Clinic",
                accepting_new_patients=True,
            )

        return user

    @staticmethod
    @transaction.atomic
    def update_user(user, data: dict):
        payload = data.copy()
        password = payload.pop("password", None)
        for field, value in payload.items():
            setattr(user, field, value)
        if password:
            user.set_password(password)
        user.save()
        return user

    @staticmethod
    @transaction.atomic
    def register_patient(data: dict):
        user = User.objects.create_user(
            username=data["username"],
            email=data["email"],
            password=data["password"],
            first_name=data["first_name"],
            last_name=data["last_name"],
            phone_number=data.get("phone_number", ""),
            role=User.Roles.PATIENT,
            is_verified=True,
        )
        patient = PatientService.create_patient(
            {
                "user": user,
                "medical_record_number": f"MRN-{str(user.id)[:8].upper()}",
                "first_name": data["first_name"],
                "last_name": data["last_name"],
                "date_of_birth": data["date_of_birth"],
                "sex": data["sex"],
                "blood_type": data.get("blood_type", "unknown"),
                "phone_number": data.get("phone_number", ""),
                "email": data["email"],
                "address": data.get("address", ""),
                "emergency_contact_name": data.get("emergency_contact_name", ""),
                "emergency_contact_phone": data.get("emergency_contact_phone", ""),
                "insurance_provider": data.get("insurance_provider", ""),
                "insurance_policy_number": data.get("insurance_policy_number", ""),
            },
            registered_by=user,
        )
        return user, patient
