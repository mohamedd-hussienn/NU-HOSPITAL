#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.clinic.models import DoctorProfile

User = get_user_model()

# Check if users exist, if not create some
doctors_data = [
    {
        "username": "dr_smith",
        "email": "dr.smith@clinic.com",
        "first_name": "John",
        "last_name": "Smith",
        "specialty": "Cardiology",
        "license_number": "LIC001",
        "department": "Heart Care"
    },
    {
        "username": "dr_johnson",
        "email": "dr.johnson@clinic.com",
        "first_name": "Sarah",
        "last_name": "Johnson",
        "specialty": "Neurology",
        "license_number": "LIC002",
        "department": "Brain Care"
    },
    {
        "username": "dr_williams",
        "email": "dr.williams@clinic.com",
        "first_name": "Mike",
        "last_name": "Williams",
        "specialty": "Orthopedics",
        "license_number": "LIC003",
        "department": "Bone Care"
    },
    {
        "username": "dr_brown",
        "email": "dr.brown@clinic.com",
        "first_name": "Emma",
        "last_name": "Brown",
        "specialty": "Dermatology",
        "license_number": "LIC004",
        "department": "Skin Care"
    },
    {
        "username": "dr_davis",
        "email": "dr.davis@clinic.com",
        "first_name": "Robert",
        "last_name": "Davis",
        "specialty": "Cardiology",
        "license_number": "LIC005",
        "department": "Heart Care"
    }
]

for doctor_info in doctors_data:
    specialty = doctor_info.pop("specialty")
    license_number = doctor_info.pop("license_number")
    department = doctor_info.pop("department")
    
    user, created = User.objects.get_or_create(username=doctor_info["username"], defaults=doctor_info)
    if created:
        user.set_password("password123")
        user.save()
        print(f"Created user: {user.username}")
    
    doctor_profile, created = DoctorProfile.objects.get_or_create(
        user=user,
        defaults={
            "specialty": specialty,
            "license_number": license_number,
            "department": department,
            "consultation_fee": 100.00,
            "accepting_new_patients": True
        }
    )
    if created:
        print(f"Created doctor profile: Dr. {user.full_name} - {specialty}")
    else:
        print(f"Doctor profile already exists: Dr. {user.full_name} - {specialty}")

print("\nAll doctors:")
for doctor in DoctorProfile.objects.all():
    print(f"- Dr. {doctor.user.full_name} ({doctor.specialty})")
