#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from rest_framework.test import APIRequestFactory, force_authenticate
from apps.clinic.views import DoctorProfileViewSet
from apps.clinic.models import DoctorProfile
from django.contrib.auth import get_user_model

User = get_user_model()

def run_test_api():
    # Test the DoctorProfileViewSet
    factory = APIRequestFactory()
    view = DoctorProfileViewSet.as_view({'get': 'list'})

    # Create a test request as an authenticated user
    test_user = User.objects.first()
    request = factory.get('/clinic/doctors/')
    force_authenticate(request, user=test_user)

    # Test the API
    response = view(request)
    print(f"Status Code: {response.status_code}")

    if response.status_code == 200:
        print(f"\n✓ API is working correctly!")
        
        # Get the actual data
        doctors_data = response.data if isinstance(response.data, list) else response.data.get('results', [])
        print(f"Number of doctors: {len(doctors_data)}")
        
        if doctors_data:
            doctor = doctors_data[0]
            print(f"\nSample doctor response:")
            for key, value in doctor.items():
                print(f"  {key}: {value}")
        
        print(f"\nAll doctors in database:")
        for doctor in DoctorProfile.objects.all():
            print(f"  - Dr. {doctor.user.full_name} ({doctor.specialty})")
    else:
        print(f"✗ API error: {response.data}")


if __name__ == "__main__":
    run_test_api()
