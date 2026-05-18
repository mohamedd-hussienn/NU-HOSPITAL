import uuid
from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.clinic.models import DoctorProfile, Prescription, TreatmentRecord
from apps.lab.models import LabRequest, LabResult
from apps.payments.models import Invoice
from apps.patients.models import Patient
from common.services.clinic_service import ClinicService
from common.services.patient_service import PatientService

User = get_user_model()


class ClinicSystemTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin_password = "AdminPass123!"
        cls.doctor_password = "DoctorPass123!"
        cls.lab_password = "LabPass123!"
        cls.patient_password = "PatientPass123!"

        cls.admin_user = User.objects.create_superuser(
            username="system_admin",
            email="admin@example.com",
            password=cls.admin_password,
            role=User.Roles.ADMIN,
            is_verified=True,
        )

        cls.doctor_user = User.objects.create_user(
            username="dr_hayes",
            email="dr.hayes@example.com",
            password=cls.doctor_password,
            first_name="Hayes",
            last_name="Clark",
            role=User.Roles.DOCTOR,
            is_verified=True,
        )

        cls.lab_user = User.objects.create_user(
            username="lab_tech",
            email="lab.tech@example.com",
            password=cls.lab_password,
            first_name="Mia",
            last_name="Reed",
            role=User.Roles.LAB_TECHNICIAN,
            is_verified=True,
        )

        cls.patient_user = User.objects.create_user(
            username="patient_amy",
            email="amy.patient@example.com",
            password=cls.patient_password,
            first_name="Amy",
            last_name="Watson",
            role=User.Roles.PATIENT,
            is_verified=True,
        )

        cls.patient = PatientService.create_patient(
            {
                "user": cls.patient_user,
                "medical_record_number": "MRN-TEST-9001",
                "first_name": "Amy",
                "last_name": "Watson",
                "date_of_birth": date(1991, 8, 18),
                "sex": Patient.Sex.FEMALE,
                "blood_type": Patient.BloodType.A_POSITIVE,
                "phone_number": "555-9001",
                "email": cls.patient_user.email,
                "address": "100 Dental Drive",
                "emergency_contact_name": "Tom Watson",
                "emergency_contact_phone": "555-9002",
                "insurance_provider": "DentalCare Plus",
                "insurance_policy_number": "DCP-5555",
            },
            registered_by=cls.admin_user,
        )

        cls.doctor_profile = ClinicService.create_doctor_profile(
            {
                "user": cls.doctor_user,
                "license_number": "DDS-2026-1800",
                "specialty": DoctorProfile.DentalSpecialties.PERIODONTICS,
                "department": "Periodontics",
                "room_number": "D201",
                "consultation_fee": 150.00,
                "accepting_new_patients": True,
            }
        )

    def authenticate(self, username, password):
        response = self.client.post(
            "/api/v1/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        return response.data["access"]

    def test_patient_registration_and_authentication(self):
        registration_payload = {
            "username": "patient_sam",
            "email": "sam.patient@example.com",
            "password": "PatientPass123!",
            "first_name": "Sam",
            "last_name": "Taylor",
            "date_of_birth": "1988-04-10",
            "sex": Patient.Sex.MALE,
            "blood_type": Patient.BloodType.O_POSITIVE,
            "phone_number": "555-1234",
            "address": "200 Dental Blvd",
            "emergency_contact_name": "Casey Taylor",
            "emergency_contact_phone": "555-1235",
            "insurance_provider": "CareDental",
            "insurance_policy_number": "POL-2026-01",
        }

        register_response = self.client.post(
            "/api/v1/auth/users/register/",
            registration_payload,
            format="json",
        )
        self.assertEqual(register_response.status_code, status.HTTP_201_CREATED)
        self.assertIn("user", register_response.data)
        self.assertIn("patient", register_response.data)
        self.assertIn("medical_record_number", register_response.data)

        token_response = self.client.post(
            "/api/v1/auth/token/",
            {
                "username": registration_payload["username"],
                "password": registration_payload["password"],
            },
            format="json",
        )
        self.assertEqual(token_response.status_code, status.HTTP_200_OK)
        self.assertIn("access", token_response.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token_response.data['access']}")
        profile_response = self.client.get("/api/v1/auth/users/me/")
        self.assertEqual(profile_response.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_response.data["email"], registration_payload["email"])
        self.assertEqual(profile_response.data["role"], User.Roles.PATIENT)

    def test_doctor_only_sees_patients_registered_by_them(self):
        self.authenticate(self.doctor_user.username, self.doctor_password)

        patient_user = User.objects.create_user(
            username="patient_tom",
            email="tom.patient@example.com",
            password="PatientPass123!",
            first_name="Tom",
            last_name="Baker",
            role=User.Roles.PATIENT,
            is_verified=True,
        )

        patient_payload = {
            "user": str(patient_user.id),
            "medical_record_number": "MRN-TEST-9002",
            "first_name": "Tom",
            "last_name": "Baker",
            "date_of_birth": "1990-01-15",
            "sex": Patient.Sex.MALE,
            "blood_type": Patient.BloodType.O_POSITIVE,
            "phone_number": "555-7777",
            "email": "tom.patient@example.com",
            "address": "300 Dental Lane",
            "emergency_contact_name": "Nina Baker",
            "emergency_contact_phone": "555-7778",
            "insurance_provider": "Care Plus",
            "insurance_policy_number": "CP-9007",
        }

        create_response = self.client.post("/api/v1/patients/", patient_payload, format="json")
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)

        list_response = self.client.get("/api/v1/patients/", format="json")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data["results"]), 1)
        self.assertEqual(list_response.data["results"][0]["user"], str(patient_user.id))

        self.authenticate(self.admin_user.username, self.admin_password)
        admin_list_response = self.client.get("/api/v1/patients/", format="json")
        self.assertGreaterEqual(len(admin_list_response.data["results"]), 2)

    def test_doctor_sees_patient_with_appointment_even_if_not_registered_by_them(self):
        self.authenticate(self.admin_user.username, self.admin_password)

        other_patient_user = User.objects.create_user(
            username="patient_jane",
            email="jane.patient@example.com",
            password="PatientPass123!",
            first_name="Jane",
            last_name="Douglas",
            role=User.Roles.PATIENT,
            is_verified=True,
        )

        other_patient_payload = {
            "user": str(other_patient_user.id),
            "medical_record_number": "MRN-TEST-9003",
            "first_name": "Jane",
            "last_name": "Douglas",
            "date_of_birth": "1987-06-20",
            "sex": Patient.Sex.FEMALE,
            "blood_type": Patient.BloodType.A_NEGATIVE,
            "phone_number": "555-8888",
            "email": "jane.patient@example.com",
            "address": "400 Clinic Road",
            "emergency_contact_name": "Evan Douglas",
            "emergency_contact_phone": "555-8889",
            "insurance_provider": "FamilyCare",
            "insurance_policy_number": "FC-1234",
        }

        create_patient_response = self.client.post("/api/v1/patients/", other_patient_payload, format="json")
        self.assertEqual(create_patient_response.status_code, status.HTTP_201_CREATED)

        self.authenticate(self.doctor_user.username, self.doctor_password)

        start = timezone.now() + timedelta(days=2)
        end = start + timedelta(hours=1)
        appointment_payload = {
            "patient": create_patient_response.data["id"],
            "doctor": str(self.doctor_profile.id),
            "scheduled_start": start.isoformat(),
            "scheduled_end": end.isoformat(),
            "reason": "Dental follow-up",
        }

        appointment_response = self.client.post("/api/v1/clinic/appointments/", appointment_payload, format="json")
        self.assertEqual(appointment_response.status_code, status.HTTP_201_CREATED)

        list_response = self.client.get("/api/v1/patients/", format="json")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertIn(str(other_patient_user.id), [patient["user"] for patient in list_response.data["results"]])

    def test_guest_cannot_access_protected_endpoints(self):
        appointment_response = self.client.get("/api/v1/clinic/appointments/", format="json")
        self.assertEqual(appointment_response.status_code, status.HTTP_401_UNAUTHORIZED)

        me_response = self.client.get("/api/v1/auth/users/me/", format="json")
        self.assertEqual(me_response.status_code, status.HTTP_401_UNAUTHORIZED)

        refresh_response = self.client.post("/api/v1/auth/token/refresh/", {"refresh": "invalid"}, format="json")
        self.assertEqual(refresh_response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_patient_cannot_access_admin_user_list(self):
        self.authenticate(self.patient_user.username, self.patient_password)
        response = self.client.get("/api/v1/auth/users/", format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_create_dental_doctor_and_view_specialty_display(self):
        self.authenticate(self.admin_user.username, self.admin_password)
        doctor_user = User.objects.create_user(
            username="dr_house",
            email="dr.house@example.com",
            password="DoctorPass123!",
            first_name="Gregory",
            last_name="House",
            role=User.Roles.DOCTOR,
            is_verified=True,
        )

        payload = {
            "user": str(doctor_user.id),
            "license_number": "DDS-2026-1801",
            "specialty": DoctorProfile.DentalSpecialties.ORTHODONTICS,
            "department": "Orthodontics",
            "room_number": "O102",
            "consultation_fee": "125.00",
            "accepting_new_patients": True,
        }

        create_response = self.client.post("/api/v1/clinic/doctors/", payload, format="json")
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_response.data["specialty"], DoctorProfile.DentalSpecialties.ORTHODONTICS)
        self.assertEqual(create_response.data["specialty_display"], "Orthodontics")

        list_response = self.client.get("/api/v1/clinic/doctors/", format="json")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        specialties = {item["specialty"] for item in list_response.data["results"]}
        self.assertIn(DoctorProfile.DentalSpecialties.ORTHODONTICS, specialties)
        self.assertIn(DoctorProfile.DentalSpecialties.PERIODONTICS, specialties)

    def test_patient_can_book_appointment_with_dental_doctor(self):
        self.authenticate(self.patient_user.username, self.patient_password)
        start = timezone.now() + timedelta(days=3)
        end = start + timedelta(hours=1)
        appointment_payload = {
            "patient": str(self.patient.id),
            "doctor": str(self.doctor_profile.id),
            "scheduled_start": start.isoformat(),
            "scheduled_end": end.isoformat(),
            "reason": "Dental cleaning and exam",
        }

        create_response = self.client.post("/api/v1/clinic/appointments/", appointment_payload, format="json")
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_response.data["patient_name"], "Amy Watson")
        self.assertEqual(create_response.data["doctor_name"], "Hayes Clark")

        appointment_id = create_response.data["id"]
        list_response = self.client.get("/api/v1/clinic/appointments/", format="json")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data["results"]), 1)

        patch_response = self.client.patch(
            f"/api/v1/clinic/appointments/{appointment_id}/",
            {"status": "cancelled"},
            format="json",
        )
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_response.data["status"], "cancelled")

        self.authenticate(self.doctor_user.username, self.doctor_password)
        doctor_list = self.client.get("/api/v1/clinic/appointments/", format="json")
        self.assertEqual(doctor_list.status_code, status.HTTP_200_OK)
        self.assertEqual(len(doctor_list.data["results"]), 1)
        self.assertEqual(doctor_list.data["results"][0]["status"], "cancelled")

    def test_overlapping_appointments_are_rejected(self):
        self.authenticate(self.patient_user.username, self.patient_password)
        start = timezone.now() + timedelta(days=4)
        payload = {
            "patient": str(self.patient.id),
            "doctor": str(self.doctor_profile.id),
            "scheduled_start": start.isoformat(),
            "scheduled_end": (start + timedelta(hours=1)).isoformat(),
            "reason": "Initial consult",
        }

        first_response = self.client.post("/api/v1/clinic/appointments/", payload, format="json")
        self.assertEqual(first_response.status_code, status.HTTP_201_CREATED)

        overlapping_response = self.client.post(
            "/api/v1/clinic/appointments/",
            {
                "patient": str(self.patient.id),
                "doctor": str(self.doctor_profile.id),
                "scheduled_start": (start + timedelta(minutes=30)).isoformat(),
                "scheduled_end": (start + timedelta(hours=1, minutes=30)).isoformat(),
                "reason": "Follow-up",
            },
            format="json",
        )
        self.assertEqual(overlapping_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("scheduled_start", overlapping_response.data)

    def test_doctor_can_create_treatment_sign_and_issue_prescription(self):
        appointment = ClinicService.book_appointment(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "scheduled_start": timezone.now() + timedelta(days=1),
                "scheduled_end": timezone.now() + timedelta(days=1, hours=1),
                "reason": "Tooth pain",
            },
            actor=self.doctor_user,
        )

        self.authenticate(self.doctor_user.username, self.doctor_password)
        treatment_payload = {
            "patient": str(self.patient.id),
            "doctor": str(self.doctor_profile.id),
            "appointment": str(appointment.id),
            "chief_complaint": "Persistent toothache",
            "diagnosis_summary": "Suspected cavity on molar.",
            "diagnosis_codes": ["K02"],
            "procedures_performed": "Cavity inspection",
            "vitals": {"blood_pressure": "120/78"},
            "doctor_notes": "Patient is sensitive to cold",
            "treatment_plan": "Schedule filling",
            "follow_up_required": True,
            "follow_up_date": (timezone.now() + timedelta(days=14)).date().isoformat(),
        }

        treatment_response = self.client.post("/api/v1/clinic/treatments/", treatment_payload, format="json")
        self.assertEqual(treatment_response.status_code, status.HTTP_201_CREATED)
        treatment_id = treatment_response.data["id"]

        sign_response = self.client.post(f"/api/v1/clinic/treatments/{treatment_id}/sign/", format="json")
        self.assertEqual(sign_response.status_code, status.HTTP_200_OK)
        self.assertEqual(sign_response.data["status"], TreatmentRecord.Status.SIGNED)

        prescription_payload = {
            "treatment_record": str(treatment_id),
            "items": [
                {
                    "medication_name": "Ibuprofen",
                    "generic_name": "Ibuprofen",
                    "strength": "200 mg",
                    "dosage": "1 tablet",
                    "route": "oral",
                    "frequency": "every 6 hours",
                    "duration_days": 5,
                    "quantity": 10,
                    "instructions": "Take with food",
                    "substitution_allowed": False,
                    "refills": 0,
                }
            ],
            "notes": "Provide pain relief and reduce inflammation.",
        }

        prescription_response = self.client.post("/api/v1/clinic/prescriptions/", prescription_payload, format="json")
        self.assertEqual(prescription_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(prescription_response.data["items"]), 1)
        self.assertEqual(prescription_response.data["status"], "issued")

    def test_pharmacist_can_view_prescriptions_but_cannot_create_them(self):
        appointment = ClinicService.book_appointment(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "scheduled_start": timezone.now() + timedelta(days=5),
                "scheduled_end": timezone.now() + timedelta(days=5, hours=1),
                "reason": "Routine exam",
            },
            actor=self.doctor_user,
        )

        treatment = ClinicService.create_treatment_record(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "appointment": appointment,
                "chief_complaint": "Routine check",
                "diagnosis_summary": "No acute findings.",
                "diagnosis_codes": ["Z00.0"],
                "procedures_performed": "Exam",
                "vitals": {"blood_pressure": "118/72"},
                "doctor_notes": "Patient in good health.",
                "treatment_plan": "Continue preventive care.",
                "status": TreatmentRecord.Status.SIGNED,
            },
            actor=self.doctor_user,
        )

        ClinicService.create_prescription(
            {"treatment_record": treatment, "diagnosis_context": "Routine care", "notes": "Standard preventive medication."},
            [
                {
                    "medication_name": "Fluoride",
                    "generic_name": "Fluoride",
                    "strength": "Topical",
                    "dosage": "Apply once",
                    "route": "topical",
                    "frequency": "once",
                    "duration_days": 1,
                    "quantity": 1,
                    "instructions": "Use as directed.",
                    "substitution_allowed": False,
                    "refills": 0,
                }
            ],
            actor=self.doctor_user,
        )

        pharmacist_user = User.objects.create_user(
            username="pharma_jane",
            email="jane.pharma@example.com",
            password="PharmPass123!",
            first_name="Jane",
            last_name="Adams",
            role=User.Roles.PHARMACIST,
            is_verified=True,
        )

        self.authenticate(pharmacist_user.username, "PharmPass123!")
        list_response = self.client.get("/api/v1/clinic/prescriptions/", format="json")
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(list_response.data["results"]), 1)

        create_response = self.client.post(
            "/api/v1/clinic/prescriptions/",
            {
                "treatment_record": str(treatment.id),
                "items": [
                    {
                        "medication_name": "Aspirin",
                        "generic_name": "Aspirin",
                        "strength": "81 mg",
                        "dosage": "1 tablet",
                        "route": "oral",
                        "frequency": "daily",
                        "duration_days": 14,
                        "quantity": 14,
                        "instructions": "Take with water.",
                        "substitution_allowed": True,
                        "refills": 0,
                    }
                ],
            },
            format="json",
        )
        self.assertEqual(create_response.status_code, status.HTTP_403_FORBIDDEN)

    def test_doctor_cannot_sign_other_doctors_treatment_record(self):
        other_doctor_user = User.objects.create_user(
            username="dr_brown",
            email="dr.brown@example.com",
            password="DoctorPass123!",
            first_name="Maya",
            last_name="Brown",
            role=User.Roles.DOCTOR,
            is_verified=True,
        )

        other_profile = ClinicService.create_doctor_profile(
            {
                "user": other_doctor_user,
                "license_number": "DDS-2026-1900",
                "specialty": DoctorProfile.DentalSpecialties.GENERAL_DENTISTRY,
                "department": "General Dentistry",
                "room_number": "D202",
                "consultation_fee": 120.00,
                "accepting_new_patients": True,
            }
        )

        appointment = ClinicService.book_appointment(
            {
                "patient": self.patient,
                "doctor": other_profile,
                "scheduled_start": timezone.now() + timedelta(days=6),
                "scheduled_end": timezone.now() + timedelta(days=6, hours=1),
                "reason": "Preventive care",
            },
            actor=other_doctor_user,
        )

        treatment = ClinicService.create_treatment_record(
            {
                "patient": self.patient,
                "doctor": other_profile,
                "appointment": appointment,
                "chief_complaint": "Routine exam",
                "diagnosis_summary": "Allergic response concerns.",
                "diagnosis_codes": ["R23"],
                "procedures_performed": "Exam",
                "vitals": {"blood_pressure": "118/76"},
                "doctor_notes": "Monitor for irritation.",
                "treatment_plan": "Observation.",
            },
            actor=other_doctor_user,
        )

        self.authenticate(self.doctor_user.username, self.doctor_password)
        sign_response = self.client.post(f"/api/v1/clinic/treatments/{treatment.id}/sign/", format="json")
        self.assertEqual(sign_response.status_code, status.HTTP_404_NOT_FOUND)
        appointment = ClinicService.book_appointment(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "scheduled_start": timezone.now() + timedelta(days=2),
                "scheduled_end": timezone.now() + timedelta(days=2, hours=1),
                "reason": "Oral swelling",
            },
            actor=self.doctor_user,
        )

        treatment = ClinicService.create_treatment_record(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "appointment": appointment,
                "chief_complaint": "Gum swelling",
                "diagnosis_summary": "Possible periodontal infection.",
                "diagnosis_codes": ["K05"],
                "procedures_performed": "Exam and X-ray review",
                "vitals": {"temperature": "98.7 F"},
                "doctor_notes": "Needs lab test.",
                "treatment_plan": "Order diagnostic workup.",
                "status": TreatmentRecord.Status.SIGNED,
            },
            actor=self.doctor_user,
        )

        self.authenticate(self.doctor_user.username, self.doctor_password)
        lab_request_payload = {
            "treatment_record": str(treatment.id),
            "tests": [
                {
                    "test_type": "blood_test",
                    "code": "BT-001",
                    "name": "CBC",
                    "specimen_type": "blood",
                    "body_site": "venous",
                    "instructions": "Fasting not required",
                }
            ],
        }

        request_response = self.client.post("/api/v1/lab/requests/", lab_request_payload, format="json")
        self.assertEqual(request_response.status_code, status.HTTP_201_CREATED)
        lab_request_id = request_response.data["id"]
        test_id = request_response.data["tests"][0]["id"]

        self.authenticate(self.lab_user.username, self.lab_password)
        accept_response = self.client.post(f"/api/v1/lab/requests/{lab_request_id}/accept/", format="json")
        self.assertEqual(accept_response.status_code, status.HTTP_200_OK)
        self.assertEqual(accept_response.data["status"], "accepted")

        start_response = self.client.post(f"/api/v1/lab/requests/{lab_request_id}/start/", format="json")
        self.assertEqual(start_response.status_code, status.HTTP_200_OK)
        self.assertEqual(start_response.data["status"], "in_progress")

        result_payload = {
            "request": str(lab_request_id),
            "test": str(test_id),
            "result_title": "CBC Completed",
            "summary": "CBC shows normal white blood cell counts.",
            "detailed_report": "All blood values are within expected ranges.",
            "abnormal_flag": False,
            "status": "preliminary",
        }

        result_response = self.client.post("/api/v1/lab/results/", result_payload, format="json")
        self.assertEqual(result_response.status_code, status.HTTP_201_CREATED)
        lab_result_id = result_response.data["id"]
        self.assertEqual(result_response.data["status"], "preliminary")

        finalize_response = self.client.post(f"/api/v1/lab/results/{lab_result_id}/finalize/", format="json")
        self.assertEqual(finalize_response.status_code, status.HTTP_200_OK)
        self.assertEqual(finalize_response.data["status"], "final")

        self.authenticate(self.patient_user.username, self.patient_password)
        patient_results = self.client.get("/api/v1/lab/results/", format="json")
        self.assertEqual(patient_results.status_code, status.HTTP_200_OK)
        self.assertEqual(len(patient_results.data["results"]), 1)
        self.assertEqual(patient_results.data["results"][0]["status"], "final")

    def test_patient_cannot_see_preliminary_lab_results(self):
        appointment = ClinicService.book_appointment(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "scheduled_start": timezone.now() + timedelta(days=7),
                "scheduled_end": timezone.now() + timedelta(days=7, hours=1),
                "reason": "Oral review",
            },
            actor=self.doctor_user,
        )

        treatment = ClinicService.create_treatment_record(
            {
                "patient": self.patient,
                "doctor": self.doctor_profile,
                "appointment": appointment,
                "chief_complaint": "Check-up",
                "diagnosis_summary": "Routine assessment.",
                "diagnosis_codes": ["Z00.0"],
                "procedures_performed": "Exam",
                "vitals": {"blood_pressure": "116/74"},
                "doctor_notes": "All stable.",
                "treatment_plan": "No follow-up required.",
                "status": TreatmentRecord.Status.SIGNED,
            },
            actor=self.doctor_user,
        )

        lab_request = LabRequest.objects.create(
            patient=self.patient,
            treatment_record=treatment,
            requested_by=self.doctor_profile,
            priority=LabRequest.Priority.ROUTINE,
            clinical_notes="Routine test",
            diagnosis_context="Routine assessment",
            created_by=self.doctor_user,
        )
        LabResult.objects.create(
            request=lab_request,
            test=None,
            result_title="Preliminary Review",
            summary="Pending report.",
            detailed_report="Results are not finalized.",
            abnormal_flag=False,
            status=LabResult.Status.PRELIMINARY,
            performed_by=self.lab_user,
        )

        self.authenticate(self.patient_user.username, self.patient_password)
        patient_results = self.client.get("/api/v1/lab/results/", format="json")
        self.assertEqual(patient_results.status_code, status.HTTP_200_OK)
        self.assertEqual(len(patient_results.data["results"]), 0)

    def test_patient_cannot_pay_other_invoice(self):
        other_user = User.objects.create_user(
            username="patient_ben",
            email="ben.patient@example.com",
            password="PatientPass123!",
            first_name="Ben",
            last_name="Miller",
            role=User.Roles.PATIENT,
            is_verified=True,
        )
        other_patient = PatientService.create_patient(
            {
                "user": other_user,
                "medical_record_number": "MRN-TEST-9002",
                "first_name": "Ben",
                "last_name": "Miller",
                "date_of_birth": date(1990, 5, 12),
                "sex": Patient.Sex.MALE,
                "blood_type": Patient.BloodType.O_NEGATIVE,
                "phone_number": "555-9003",
                "email": other_user.email,
                "address": "200 Dental Plaza",
                "emergency_contact_name": "Lisa Miller",
                "emergency_contact_phone": "555-9004",
                "insurance_provider": "DentalGuard",
                "insurance_policy_number": "DG-9876",
            },
            registered_by=self.admin_user,
        )

        invoice = Invoice.objects.create(
            patient=other_patient,
            invoice_number="INV-TEST-0001",
            description="Other patient service",
            amount=100.00,
        )

        self.authenticate(self.patient_user.username, self.patient_password)
        payment_response = self.client.post(
            f"/api/v1/payments/invoices/{invoice.id}/pay/",
            {"amount": "100.00", "method": "card", "provider_reference": "test-bad"},
            format="json",
        )
        self.assertEqual(payment_response.status_code, status.HTTP_404_NOT_FOUND)

    def test_token_refresh_endpoint_returns_new_access_token(self):
        login_response = self.client.post(
            "/api/v1/auth/token/",
            {"username": self.patient_user.username, "password": self.patient_password},
            format="json",
        )
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertIn("refresh", login_response.data)

        refresh_response = self.client.post(
            "/api/v1/auth/token/refresh/",
            {"refresh": login_response.data["refresh"]},
            format="json",
        )
        self.assertEqual(refresh_response.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_response.data)

    def test_patient_cannot_view_another_patients_appointments(self):
        other_user = User.objects.create_user(
            username="patient_alex",
            email="alex.patient@example.com",
            password="PatientPass123!",
            first_name="Alex",
            last_name="Green",
            role=User.Roles.PATIENT,
            is_verified=True,
        )
        other_patient = PatientService.create_patient(
            {
                "user": other_user,
                "medical_record_number": "MRN-TEST-9003",
                "first_name": "Alex",
                "last_name": "Green",
                "date_of_birth": date(1993, 6, 20),
                "sex": Patient.Sex.OTHER,
                "blood_type": Patient.BloodType.A_NEGATIVE,
                "phone_number": "555-9005",
                "email": other_user.email,
                "address": "300 Dental Lane",
                "emergency_contact_name": "Rita Green",
                "emergency_contact_phone": "555-9006",
                "insurance_provider": "SmileCare",
                "insurance_policy_number": "SC-4321",
            },
            registered_by=self.admin_user,
        )
        ClinicService.book_appointment(
            {
                "patient": other_patient,
                "doctor": self.doctor_profile,
                "scheduled_start": timezone.now() + timedelta(days=8),
                "scheduled_end": timezone.now() + timedelta(days=8, hours=1),
                "reason": "Other patient booking",
            },
            actor=self.doctor_user,
        )

        self.authenticate(self.patient_user.username, self.patient_password)
        response = self.client.get("/api/v1/clinic/appointments/", format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 0)

    def test_patient_cannot_book_appointment_in_past(self):
        self.authenticate(self.patient_user.username, self.patient_password)
        start = timezone.now() - timedelta(days=1)
        response = self.client.post(
            "/api/v1/clinic/appointments/",
            {
                "patient": str(self.patient.id),
                "doctor": str(self.doctor_profile.id),
                "scheduled_start": start.isoformat(),
                "scheduled_end": (start + timedelta(hours=1)).isoformat(),
                "reason": "Backdated appointment",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("scheduled_start", response.data)
        self.assertEqual(response.data["scheduled_start"], "Appointment cannot be scheduled in the past.")
        self.authenticate(self.admin_user.username, self.admin_password)
        due_at = (timezone.now() + timedelta(days=7)).isoformat()
        invoice_payload = {
            "patient": str(self.patient.id),
            "description": "Dental consultation and hygiene services",
            "amount": "175.00",
            "due_at": due_at,
        }

        invoice_response = self.client.post("/api/v1/payments/invoices/", invoice_payload, format="json")
        self.assertEqual(invoice_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(invoice_response.data["status"], "pending")
        self.assertEqual(invoice_response.data["patient_name"], "Amy Watson")
        self.assertIn("invoice_number", invoice_response.data)
        invoice_id = invoice_response.data["id"]

        self.authenticate(self.patient_user.username, self.patient_password)
        payment_payload = {"amount": "175.00", "method": "card", "provider_reference": "test-payment-123"}
        payment_response = self.client.post(
            f"/api/v1/payments/invoices/{invoice_id}/pay/",
            payment_payload,
            format="json",
        )
        self.assertEqual(payment_response.status_code, status.HTTP_200_OK)
        self.assertEqual(payment_response.data["status"], "succeeded")
        self.assertEqual(payment_response.data["amount"], "175.00")

        invoices_response = self.client.get("/api/v1/payments/invoices/", format="json")
        self.assertEqual(invoices_response.status_code, status.HTTP_200_OK)
        self.assertEqual(invoices_response.data["results"][0]["status"], "paid")

        transactions_response = self.client.get("/api/v1/payments/transactions/", format="json")
        self.assertEqual(transactions_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(transactions_response.data["results"]), 1)
        self.assertEqual(transactions_response.data["results"][0]["amount"], "175.00")
