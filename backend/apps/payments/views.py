from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import Roles, has_role
from common.viewsets import ServiceBackedModelViewSet

from .models import Invoice, PaymentTransaction
from .serializers import InvoiceSerializer, PayInvoiceSerializer, PaymentTransactionSerializer
from .services import PaymentService


class InvoiceViewSet(ServiceBackedModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated]
    queryset = Invoice.objects.select_related("patient").prefetch_related("transactions")

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(
                Q(doctor__user=user)
                | Q(patient__registered_by=user)
                | Q(patient__appointments__doctor__user=user)
            ).distinct()
        if has_role(user, Roles.PATIENT):
            return queryset.filter(patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN):
            self.permission_denied(self.request, message="Only admins can create invoices manually.")
        serializer.instance = PaymentService.create_invoice(serializer.validated_data)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN):
            self.permission_denied(self.request, message="Only admins can update invoices.")
        serializer.instance = PaymentService.update_invoice(serializer.instance, serializer.validated_data)

    @action(detail=True, methods=["post"])
    def pay(self, request, pk=None):
        invoice = self.get_object()
        if has_role(request.user, Roles.PATIENT) and invoice.patient.user_id != request.user.id:
            self.permission_denied(request, message="Patients can only pay their own invoices.")
        if not has_role(request.user, Roles.ADMIN, Roles.PATIENT):
            self.permission_denied(request, message="You cannot pay invoices.")
        input_serializer = PayInvoiceSerializer(data=request.data)
        input_serializer.is_valid(raise_exception=True)
        transaction = PaymentService.pay_invoice(invoice, input_serializer.validated_data, actor=request.user)
        return Response(PaymentTransactionSerializer(transaction).data, status=status.HTTP_200_OK)


class PaymentTransactionViewSet(ServiceBackedModelViewSet):
    serializer_class = PaymentTransactionSerializer
    permission_classes = [IsAuthenticated]
    queryset = PaymentTransaction.objects.select_related("invoice__patient", "processed_by")

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.PATIENT):
            return queryset.filter(invoice__patient__user=user)
        return queryset.none()
