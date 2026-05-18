import uuid

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError


class PaymentService:
    @staticmethod
    @transaction.atomic
    def create_invoice_for_order(order):
        from apps.payments.models import Invoice

        return Invoice.objects.create(
            patient=order.patient,
            invoice_number=f"INV-{str(order.id)[:8].upper()}",
            description="Medicine order",
            amount=order.total_amount,
            due_at=timezone.now() + timezone.timedelta(days=7),
        )

    @staticmethod
    @transaction.atomic
    def create_invoice(data: dict):
        from apps.payments.models import Invoice

        payload = data.copy()
        if not payload.get("invoice_number"):
            payload["invoice_number"] = f"INV-{uuid.uuid4().hex[:12].upper()}"
        return Invoice.objects.create(**payload)

    @staticmethod
    @transaction.atomic
    def update_invoice(invoice, data: dict):
        allowed_fields = {"description", "amount", "status", "due_at"}
        for field in data:
            if field not in allowed_fields:
                raise ValidationError({field: "This invoice field cannot be changed here."})
        for field, value in data.items():
            setattr(invoice, field, value)
        if invoice.status == "paid" and not invoice.paid_at:
            invoice.paid_at = timezone.now()
        invoice.save()
        return invoice

    @staticmethod
    @transaction.atomic
    def pay_invoice(invoice, data: dict, actor=None):
        from apps.payments.models import Invoice, PaymentTransaction

        if invoice.status == Invoice.Status.PAID:
            raise ValidationError("Invoice is already paid.")
        amount = data.get("amount") or invoice.amount
        if amount != invoice.amount:
            raise ValidationError({"amount": "Payment amount must match the invoice amount."})
        transaction = PaymentTransaction.objects.create(
            invoice=invoice,
            processed_by=actor,
            amount=amount,
            method=data.get("method", "card"),
            provider_reference=data.get("provider_reference", "mock-checkout"),
            status=PaymentTransaction.Status.SUCCEEDED,
        )
        invoice.status = Invoice.Status.PAID
        invoice.paid_at = timezone.now()
        invoice.save(update_fields=["status", "paid_at", "updated_at"])
        return transaction

    @staticmethod
    @transaction.atomic
    def create_invoice_for_treatment(treatment):
        from apps.payments.models import Invoice

        invoice_number = f"INV-TREAT-{str(treatment.id)[:8].upper()}"
        description = f"Treatment {treatment.id} - {treatment.chief_complaint} (Dr. {treatment.doctor.user.full_name})"
        amount = getattr(treatment.doctor, "consultation_fee", 0) or 0
        return Invoice.objects.create(
            patient=treatment.patient,
            doctor=treatment.doctor,
            treatment=treatment,
            invoice_number=invoice_number,
            description=description,
            amount=amount,
            due_at=timezone.now() + timezone.timedelta(days=7),
        )
