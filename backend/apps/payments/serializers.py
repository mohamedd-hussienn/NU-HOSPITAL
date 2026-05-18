from rest_framework import serializers

from .models import Invoice, PaymentTransaction


class PaymentTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTransaction
        fields = [
            "id",
            "invoice",
            "processed_by",
            "amount",
            "method",
            "provider_reference",
            "status",
            "processed_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "processed_by",
            "status",
            "processed_at",
            "created_at",
            "updated_at",
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.SerializerMethodField()
    transactions = PaymentTransactionSerializer(many=True, read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id",
            "patient",
            "doctor",
            "patient_name",
            "doctor_name",
            "treatment",
            "invoice_number",
            "description",
            "amount",
            "status",
            "due_at",
            "paid_at",
            "transactions",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "patient_name",
            "invoice_number",
            "paid_at",
            "transactions",
            "created_at",
            "updated_at",
        ]

    def get_patient_name(self, obj: Invoice) -> str:
        return f"{obj.patient.first_name} {obj.patient.last_name}".strip()

    def get_doctor_name(self, obj: Invoice) -> str:
        if obj.doctor:
            return obj.doctor.user.full_name
        return ""


class PayInvoiceSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    method = serializers.ChoiceField(choices=["card", "wallet", "cash"], default="card")
    provider_reference = serializers.CharField(required=False, allow_blank=True)
