from django.conf import settings
from django.db import models
from django.utils import timezone

from common.models import UUIDTimestampedModel


class LabRequest(UUIDTimestampedModel):
    class Priority(models.TextChoices):
        ROUTINE = "routine", "Routine"
        URGENT = "urgent", "Urgent"
        STAT = "stat", "STAT"

    class Status(models.TextChoices):
        REQUESTED = "requested", "Requested"
        ACCEPTED = "accepted", "Accepted"
        IN_PROGRESS = "in_progress", "In Progress"
        RESULT_READY = "result_ready", "Result Ready"
        CANCELLED = "cancelled", "Cancelled"

    patient = models.ForeignKey("patients.Patient", on_delete=models.PROTECT, related_name="lab_requests")
    treatment_record = models.ForeignKey(
        "clinic.TreatmentRecord",
        on_delete=models.PROTECT,
        related_name="lab_requests",
    )
    requested_by = models.ForeignKey(
        "clinic.DoctorProfile",
        on_delete=models.PROTECT,
        related_name="lab_requests",
    )
    priority = models.CharField(max_length=16, choices=Priority.choices, default=Priority.ROUTINE)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.REQUESTED)
    clinical_notes = models.TextField(blank=True)
    diagnosis_context = models.TextField(blank=True)
    requested_at = models.DateTimeField(default=timezone.now)
    accepted_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="created_lab_requests",
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ["-requested_at"]
        indexes = [
            models.Index(fields=["patient", "requested_at"]),
            models.Index(fields=["status", "priority"]),
            models.Index(fields=["requested_by", "requested_at"]),
        ]

    def __str__(self) -> str:
        return f"Lab request {self.id} for {self.patient}"


class LabRequestTest(UUIDTimestampedModel):
    class TestType(models.TextChoices):
        BLOOD_TEST = "blood_test", "Blood Test"
        URINE_TEST = "urine_test", "Urine Test"
        XRAY = "xray", "X-Ray"
        CT_SCAN = "ct_scan", "CT Scan"
        MRI = "mri", "MRI"
        ULTRASOUND = "ultrasound", "Ultrasound"
        PATHOLOGY = "pathology", "Pathology"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    request = models.ForeignKey(LabRequest, on_delete=models.CASCADE, related_name="tests")
    test_type = models.CharField(max_length=32, choices=TestType.choices)
    code = models.CharField(max_length=80, blank=True)
    name = models.CharField(max_length=180)
    specimen_type = models.CharField(max_length=120, blank=True)
    body_site = models.CharField(max_length=120, blank=True)
    instructions = models.TextField(blank=True)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.PENDING)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["test_type", "status"]),
            models.Index(fields=["code"]),
        ]

    def __str__(self) -> str:
        return self.name


class LabResult(UUIDTimestampedModel):
    class Status(models.TextChoices):
        PRELIMINARY = "preliminary", "Preliminary"
        FINAL = "final", "Final"
        AMENDED = "amended", "Amended"

    request = models.ForeignKey(LabRequest, on_delete=models.CASCADE, related_name="results")
    test = models.ForeignKey(
        LabRequestTest,
        on_delete=models.SET_NULL,
        related_name="results",
        null=True,
        blank=True,
    )
    result_title = models.CharField(max_length=180)
    summary = models.TextField()
    detailed_report = models.TextField(blank=True)
    abnormal_flag = models.BooleanField(default=False)
    report_file = models.FileField(upload_to="lab_results/reports/", null=True, blank=True)
    image_file = models.ImageField(upload_to="lab_results/images/", null=True, blank=True)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.PRELIMINARY)
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="performed_lab_results",
        null=True,
        blank=True,
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="verified_lab_results",
        null=True,
        blank=True,
    )
    released_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-released_at", "-created_at"]
        indexes = [
            models.Index(fields=["status", "released_at"]),
            models.Index(fields=["abnormal_flag"]),
        ]

    def __str__(self) -> str:
        return self.result_title
