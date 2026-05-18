import uuid

from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models


class HealthcareUserManager(UserManager):
    def create_superuser(self, username, email=None, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", User.Roles.ADMIN)
        return super().create_superuser(username, email, password, **extra_fields)


class User(AbstractUser):
    class Roles(models.TextChoices):
        PATIENT = "patient", "Patient"
        DOCTOR = "doctor", "Doctor"
        PHARMACIST = "pharmacist", "Pharmacist"
        LAB_TECHNICIAN = "lab_technician", "Lab Technician"
        ADMIN = "admin", "Admin"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=32, choices=Roles.choices, default=Roles.PATIENT)
    phone_number = models.CharField(max_length=32, blank=True)
    is_verified = models.BooleanField(default=False)

    objects = HealthcareUserManager()

    class Meta:
        ordering = ["username"]

    @property
    def full_name(self) -> str:
        return self.get_full_name() or self.username
