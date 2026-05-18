#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.clinic.models import DoctorProfile

User = get_user_model()

# Delete all sample test doctors
sample_usernames = ['dr_smith', 'dr_johnson', 'dr_williams', 'dr_brown', 'dr_davis']

for username in sample_usernames:
    try:
        user = User.objects.get(username=username)
        print(f"Deleting test user: {username}")
        user.delete()
    except User.DoesNotExist:
        print(f"User {username} not found")

print("\nRemaining doctors:")
remaining = DoctorProfile.objects.all()
if remaining.exists():
    for doctor in remaining:
        print(f"  - Dr. {doctor.user.full_name} ({doctor.specialty})")
else:
    print("  No doctors in database")

print("\n✓ Sample test doctors deleted successfully!")
