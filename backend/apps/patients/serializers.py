from rest_framework import serializers

from .models import Patient


class PatientSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = Patient
        fields = [
            "id",
            "user",
            "medical_record_number",
            "first_name",
            "last_name",
            "full_name",
            "date_of_birth",
            "sex",
            "blood_type",
            "phone_number",
            "email",
            "address",
            "emergency_contact_name",
            "emergency_contact_phone",
            "insurance_provider",
            "insurance_policy_number",
            "registered_by",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "full_name", "registered_by", "created_at", "updated_at"]

    def get_full_name(self, obj: Patient) -> str:
        return f"{obj.first_name} {obj.last_name}".strip()
