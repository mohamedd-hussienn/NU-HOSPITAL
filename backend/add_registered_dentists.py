#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.clinic.models import DoctorProfile

User = get_user_model()

# Registered dental doctors
registered_doctors = [
    {
        "username": "dr_sarah_patel",
        "email": "sarah.patel@dentalclinic.com",
        "first_name": "Sarah",
        "last_name": "Patel",
        "specialty": "general_dentistry",
        "license_number": "DEN2024001",
        "department": "Dental Clinic",
        "consultation_fee": 150.00
    },
    {
        "username": "dr_james_smith",
        "email": "james.smith@dentalclinic.com",
        "first_name": "James",
        "last_name": "Smith",
        "specialty": "orthodontics",
        "license_number": "DEN2024002",
        "department": "Dental Clinic",
        "consultation_fee": 200.00
    },
    {
        "username": "dr_emily_wilson",
        "email": "emily.wilson@dentalclinic.com",
        "first_name": "Emily",
        "last_name": "Wilson",
        "specialty": "periodontics",
        "license_number": "DEN2024003",
        "department": "Dental Clinic",
        "consultation_fee": 175.00
    },
    {
        "username": "dr_michael_chen",
        "email": "michael.chen@dentalclinic.com",
        "first_name": "Michael",
        "last_name": "Chen",
        "specialty": "pediatric_dentistry",
        "license_number": "DEN2024004",
        "department": "Dental Clinic",
        "consultation_fee": 125.00
    },
    {
        "username": "dr_lisa_thompson",
        "email": "lisa.thompson@dentalclinic.com",
        "first_name": "Lisa",
        "last_name": "Thompson",
        "specialty": "endodontics",
        "license_number": "DEN2024005",
        "department": "Dental Clinic",
        "consultation_fee": 180.00
    },
    {
        "username": "dr_david_kumar",
        "email": "david.kumar@dentalclinic.com",
        "first_name": "David",
        "last_name": "Kumar",
        "specialty": "implant_dentistry",
        "license_number": "DEN2024006",
        "department": "Dental Clinic",
        "consultation_fee": 250.00
    }
]

print("Adding registered dental doctors...\n")

for doctor_info in registered_doctors:
    specialty = doctor_info.pop("specialty")
    license_number = doctor_info.pop("license_number")
    department = doctor_info.pop("department")
    consultation_fee = doctor_info.pop("consultation_fee")
    
    user, created = User.objects.get_or_create(username=doctor_info["username"], defaults=doctor_info)
    if created:
        user.set_password("password123")
        user.save()
        print(f"✓ Created user: {user.username}")
    
    doctor_profile, created = DoctorProfile.objects.get_or_create(
        user=user,
        defaults={
            "specialty": specialty,
            "license_number": license_number,
            "department": department,
            "consultation_fee": consultation_fee,
            "accepting_new_patients": True
        }
    )
    if created:
        print(f"✓ Created doctor profile: Dr. {user.full_name} - {doctor_profile.get_specialty_display()}")
    else:
        print(f"⚠ Doctor profile already exists: Dr. {user.full_name}")

print("\n" + "="*50)
print("Registered Dental Doctors:")
print("="*50)
for doctor in DoctorProfile.objects.all():
    print(f"  Dr. {doctor.user.full_name}")
    print(f"    Specialty: {doctor.get_specialty_display()}")
    print(f"    License: {doctor.license_number}")
    print(f"    Fee: ${doctor.consultation_fee}")
    print()
