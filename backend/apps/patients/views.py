from django.db.models import Q
from rest_framework.permissions import IsAuthenticated

from common.permissions import Roles, has_role
from common.services.patient_service import PatientService
from common.viewsets import ServiceBackedModelViewSet

from .models import Patient
from .serializers import PatientSerializer


class PatientViewSet(ServiceBackedModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]
    queryset = Patient.objects.select_related("user", "registered_by").all()

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(
                Q(registered_by=user)
                | Q(appointments__doctor__user=user)
                | Q(treatment_records__doctor__user=user)
                | Q(emr__primary_physician__user=user)
            ).distinct()
        if has_role(user, Roles.PATIENT):
            return queryset.filter(user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only clinic staff can register patients.")
        serializer.instance = PatientService.create_patient(serializer.validated_data, registered_by=self.request.user)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only clinic staff can update patient demographics.")
        serializer.instance = PatientService.update_patient(serializer.instance, serializer.validated_data)

    def perform_destroy(self, instance):
        if not has_role(self.request.user, Roles.ADMIN):
            self.permission_denied(self.request, message="Only admins can deactivate patient records.")
        PatientService.deactivate_patient(instance)
