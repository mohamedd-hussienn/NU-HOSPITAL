from django.conf import settings
from django.db import models
from django.utils import timezone

from common.models import UUIDTimestampedModel


class DoctorProfile(UUIDTimestampedModel):
    class DentalSpecialties(models.TextChoices):
        GENERAL_DENTISTRY = "general_dentistry", "General Dentistry"
        ORTHODONTICS = "orthodontics", "Orthodontics"
        PERIODONTICS = "periodontics", "Periodontics"
        PEDIATRIC_DENTISTRY = "pediatric_dentistry", "Pediatric Dentistry"
        PROSTHODONTICS = "prosthodontics", "Prosthodontics"
        ENDODONTICS = "endodontics", "Endodontics"
        ORAL_SURGERY = "oral_surgery", "Oral Surgery"
        COSMETIC_DENTISTRY = "cosmetic_dentistry", "Cosmetic Dentistry"
        IMPLANT_DENTISTRY = "implant_dentistry", "Implant Dentistry"
        ORAL_PATHOLOGY = "oral_pathology", "Oral Pathology"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="doctor_profile",
    )
    license_number = models.CharField(max_length=80, unique=True)
    specialty = models.CharField(
        max_length=50,
        choices=DentalSpecialties.choices,
        default=DentalSpecialties.GENERAL_DENTISTRY
    )
    department = models.CharField(max_length=120, blank=True, default="Dental Clinic")
    room_number = models.CharField(max_length=40, blank=True)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    accepting_new_patients = models.BooleanField(default=True)

    class Meta:
        ordering = ["specialty", "user__last_name", "user__first_name"]
        indexes = [
            models.Index(fields=["license_number"]),
            models.Index(fields=["specialty"]),
        ]

    def __str__(self) -> str:
        return f"Dr. {self.user.full_name} ({self.get_specialty_display()})"


class EMR(UUIDTimestampedModel):
    patient = models.OneToOneField(
        "patients.Patient",
        on_delete=models.CASCADE,
        related_name="emr",
    )
    primary_physician = models.ForeignKey(
        DoctorProfile,
        on_delete=models.SET_NULL,
        related_name="primary_patient_emrs",
        null=True,
        blank=True,
    )
    chronic_diseases = models.JSONField(default=list, blank=True)
    allergies = models.JSONField(default=list, blank=True)
    ongoing_conditions = models.JSONField(default=list, blank=True)
    past_diagnoses_summary = models.TextField(blank=True)
    medical_history = models.TextField(blank=True)
    surgical_history = models.TextField(blank=True)
    family_history = models.TextField(blank=True)
    social_history = models.TextField(blank=True)
    current_medications = models.JSONField(default=list, blank=True)
    immunizations = models.JSONField(default=list, blank=True)
    risk_factors = models.JSONField(default=list, blank=True)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="updated_emrs",
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ["patient__last_name", "patient__first_name"]

    def __str__(self) -> str:
        return f"EMR - {self.patient}"


class EMRClinicalEvent(UUIDTimestampedModel):
    class EventType(models.TextChoices):
        DIAGNOSIS = "diagnosis", "Diagnosis"
        PRESCRIPTION = "prescription", "Prescription"
        LAB_RESULT = "lab_result", "Lab Result"
        PROCEDURE = "procedure", "Procedure"
        EMR_UPDATE = "emr_update", "EMR Update"
        OTHER = "other", "Other"

    emr = models.ForeignKey(EMR, on_delete=models.CASCADE, related_name="clinical_events")
    event_type = models.CharField(max_length=32, choices=EventType.choices)
    title = models.CharField(max_length=180)
    summary = models.TextField(blank=True)
    source_app = models.CharField(max_length=64, blank=True)
    source_object_id = models.UUIDField(null=True, blank=True)
    occurred_at = models.DateTimeField(default=timezone.now)
    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="recorded_emr_events",
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ["-occurred_at", "-created_at"]
        indexes = [
            models.Index(fields=["event_type", "occurred_at"]),
            models.Index(fields=["source_app", "source_object_id"]),
        ]

    def __str__(self) -> str:
        return f"{self.get_event_type_display()} - {self.title}"


class Appointment(UUIDTimestampedModel):
    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        CHECKED_IN = "checked_in", "Checked In"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"
        NO_SHOW = "no_show", "No Show"

    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="appointments")
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.PROTECT, related_name="appointments")
    scheduled_start = models.DateTimeField()
    scheduled_end = models.DateTimeField()
    reason = models.CharField(max_length=240)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.SCHEDULED)
    notes = models.TextField(blank=True)
    booked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="booked_appointments",
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ["scheduled_start"]
        indexes = [
            models.Index(fields=["scheduled_start", "status"]),
            models.Index(fields=["patient", "scheduled_start"]),
            models.Index(fields=["doctor", "scheduled_start"]),
        ]

    def __str__(self) -> str:
        return f"{self.patient} with {self.doctor} at {self.scheduled_start}"


class TreatmentRecord(UUIDTimestampedModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        SIGNED = "signed", "Signed"
        AMENDED = "amended", "Amended"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey("patients.Patient", on_delete=models.CASCADE, related_name="treatment_records")
    emr = models.ForeignKey(EMR, on_delete=models.PROTECT, related_name="treatment_records")
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.PROTECT, related_name="treatment_records")
    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.SET_NULL,
        related_name="treatment_record",
        null=True,
        blank=True,
    )
    visit_datetime = models.DateTimeField(default=timezone.now)
    chief_complaint = models.CharField(max_length=240)
    symptoms = models.TextField(blank=True)
    diagnosis_summary = models.TextField()
    diagnosis_codes = models.JSONField(default=list, blank=True)
    procedures_performed = models.TextField(blank=True)
    vitals = models.JSONField(default=dict, blank=True)
    doctor_notes = models.TextField(blank=True)
    treatment_plan = models.TextField(blank=True)
    follow_up_required = models.BooleanField(default=False)
    follow_up_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.DRAFT)
    signed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-visit_datetime"]
        indexes = [
            models.Index(fields=["patient", "visit_datetime"]),
            models.Index(fields=["doctor", "visit_datetime"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self) -> str:
        return f"{self.patient} - {self.visit_datetime.date()} - {self.chief_complaint}"


class Prescription(UUIDTimestampedModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        ISSUED = "issued", "Issued"
        PARTIALLY_FULFILLED = "partially_fulfilled", "Partially Fulfilled"
        FULFILLED = "fulfilled", "Fulfilled"
        CANCELLED = "cancelled", "Cancelled"

    treatment_record = models.ForeignKey(
        TreatmentRecord,
        on_delete=models.PROTECT,
        related_name="prescriptions",
    )
    patient = models.ForeignKey("patients.Patient", on_delete=models.PROTECT, related_name="prescriptions")
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.PROTECT, related_name="prescriptions")
    issued_at = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.DRAFT)
    diagnosis_context = models.TextField(blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-issued_at"]
        indexes = [
            models.Index(fields=["patient", "issued_at"]),
            models.Index(fields=["doctor", "issued_at"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self) -> str:
        return f"Prescription {self.id} for {self.patient}"


class PrescriptionItem(UUIDTimestampedModel):
    prescription = models.ForeignKey(Prescription, on_delete=models.CASCADE, related_name="items")
    medication_name = models.CharField(max_length=180)
    generic_name = models.CharField(max_length=180, blank=True)
    strength = models.CharField(max_length=80)
    dosage = models.CharField(max_length=120)
    route = models.CharField(max_length=80, blank=True)
    frequency = models.CharField(max_length=120)
    duration_days = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField()
    instructions = models.TextField(blank=True)
    substitution_allowed = models.BooleanField(default=True)
    refills = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["medication_name"]),
        ]

    def __str__(self) -> str:
        return f"{self.medication_name} {self.strength}"
