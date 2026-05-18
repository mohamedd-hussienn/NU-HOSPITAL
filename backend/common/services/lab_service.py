from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from common.permissions import Roles
from common.services.emr_service import EMRService


class LabService:
    @staticmethod
    @transaction.atomic
    def create_request(data: dict, tests_data: list[dict], actor=None):
        from apps.lab.models import LabRequest, LabRequestTest

        treatment = data["treatment_record"]
        if actor and actor.role == Roles.DOCTOR and treatment.doctor.user_id != actor.id:
            raise PermissionDenied("Doctors can only request diagnostics from their own treatment records.")
        if not tests_data:
            raise ValidationError({"tests": "At least one diagnostic test is required."})

        request = LabRequest.objects.create(
            treatment_record=treatment,
            patient=treatment.patient,
            requested_by=treatment.doctor,
            priority=data.get("priority", LabRequest.Priority.ROUTINE),
            clinical_notes=data.get("clinical_notes", ""),
            diagnosis_context=data.get("diagnosis_context") or treatment.diagnosis_summary,
            requested_at=data.get("requested_at", timezone.now()),
            created_by=actor,
        )
        for test in tests_data:
            LabRequestTest.objects.create(request=request, **test)
        EMRService.add_clinical_event(
            emr=treatment.emr,
            event_type="procedure",
            title="Diagnostic request created",
            summary=f"Lab request {request.id} created from treatment record {treatment.id}.",
            source_app="lab",
            source_object_id=request.id,
            recorded_by=actor,
        )
        return request

    @staticmethod
    @transaction.atomic
    def update_request(request, data: dict):
        allowed_fields = {"priority", "status", "clinical_notes", "diagnosis_context"}
        for field in data:
            if field not in allowed_fields:
                raise ValidationError({field: "This lab request field cannot be changed here."})
        if data.get("status") == "accepted" and not request.accepted_at:
            request.accepted_at = timezone.now()
        if data.get("status") == "result_ready" and not request.completed_at:
            request.completed_at = timezone.now()
        for field, value in data.items():
            setattr(request, field, value)
        request.save()
        return request

    @staticmethod
    @transaction.atomic
    def accept_request(request, actor=None):
        request.status = "accepted"
        request.accepted_at = timezone.now()
        request.save(update_fields=["status", "accepted_at", "updated_at"])
        return request

    @staticmethod
    @transaction.atomic
    def start_request(request, actor=None):
        if request.status not in {"requested", "accepted"}:
            raise ValidationError("Only requested or accepted diagnostics can be started.")
        request.status = "in_progress"
        if not request.accepted_at:
            request.accepted_at = timezone.now()
        request.save(update_fields=["status", "accepted_at", "updated_at"])
        request.tests.filter(status="pending").update(status="in_progress", updated_at=timezone.now())
        return request

    @staticmethod
    @transaction.atomic
    def create_result(data: dict, actor=None):
        from apps.lab.models import LabResult

        request = data["request"]
        test = data.get("test")
        if test and test.request_id != request.id:
            raise ValidationError({"test": "The selected test does not belong to this lab request."})
        result = LabResult.objects.create(
            **data,
            performed_by=actor,
            verified_by=actor if data.get("status") == LabResult.Status.FINAL else None,
            released_at=timezone.now() if data.get("status") == LabResult.Status.FINAL else None,
        )
        if test:
            test.status = "completed"
            test.save(update_fields=["status", "updated_at"])
        if result.status == LabResult.Status.FINAL:
            LabService._mark_result_ready(result, actor)
        return result

    @staticmethod
    @transaction.atomic
    def update_result(result, data: dict, actor=None):
        previous_status = result.status
        for field, value in data.items():
            setattr(result, field, value)
        if result.status == "final" and previous_status != "final":
            result.verified_by = actor
            result.released_at = timezone.now()
        result.save()
        if result.status == "final" and previous_status != "final":
            LabService._mark_result_ready(result, actor)
        return result

    @staticmethod
    @transaction.atomic
    def finalize_result(result, actor=None):
        if result.status == "final":
            return result
        result.status = "final"
        result.verified_by = actor
        result.released_at = timezone.now()
        result.save(update_fields=["status", "verified_by", "released_at", "updated_at"])
        LabService._mark_result_ready(result, actor)
        return result

    @staticmethod
    def _mark_result_ready(result, actor=None):
        request = result.request
        request.status = "result_ready"
        request.completed_at = timezone.now()
        request.save(update_fields=["status", "completed_at", "updated_at"])
        EMRService.add_clinical_event(
            emr=request.treatment_record.emr,
            event_type="lab_result",
            title=result.result_title,
            summary=result.summary,
            source_app="lab",
            source_object_id=result.id,
            occurred_at=result.released_at or timezone.now(),
            recorded_by=actor,
        )
