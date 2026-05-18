from rest_framework import serializers

from .models import LabRequest, LabRequestTest, LabResult


class LabRequestTestSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabRequestTest
        fields = [
            "id",
            "test_type",
            "code",
            "name",
            "specimen_type",
            "body_site",
            "instructions",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "status", "created_at", "updated_at"]


class LabRequestSerializer(serializers.ModelSerializer):
    tests = LabRequestTestSerializer(many=True, required=False)
    patient_name = serializers.SerializerMethodField()
    requested_by_name = serializers.CharField(source="requested_by.user.full_name", read_only=True)

    class Meta:
        model = LabRequest
        fields = [
            "id",
            "patient",
            "patient_name",
            "treatment_record",
            "requested_by",
            "requested_by_name",
            "priority",
            "status",
            "clinical_notes",
            "diagnosis_context",
            "requested_at",
            "accepted_at",
            "completed_at",
            "created_by",
            "tests",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "patient",
            "patient_name",
            "requested_by",
            "requested_by_name",
            "status",
            "accepted_at",
            "completed_at",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def get_patient_name(self, obj: LabRequest) -> str:
        return f"{obj.patient.first_name} {obj.patient.last_name}".strip()


class LabResultSerializer(serializers.ModelSerializer):
    request_status = serializers.CharField(source="request.status", read_only=True)
    patient = serializers.UUIDField(source="request.patient_id", read_only=True)
    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = LabResult
        fields = [
            "id",
            "request",
            "request_status",
            "patient",
            "patient_name",
            "test",
            "result_title",
            "summary",
            "detailed_report",
            "abnormal_flag",
            "report_file",
            "image_file",
            "status",
            "performed_by",
            "verified_by",
            "released_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "request_status",
            "patient",
            "patient_name",
            "performed_by",
            "verified_by",
            "released_at",
            "created_at",
            "updated_at",
        ]

    def get_patient_name(self, obj: LabResult) -> str:
        patient = obj.request.patient
        return f"{patient.first_name} {patient.last_name}".strip()
