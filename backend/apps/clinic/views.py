from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import Roles, has_role
from common.services.clinic_service import ClinicService
from common.services.emr_service import EMRService
from common.viewsets import ServiceBackedModelViewSet

from .models import Appointment, DoctorProfile, EMR, EMRClinicalEvent, Prescription, TreatmentRecord
from .serializers import (
    AppointmentSerializer,
    DoctorProfileSerializer,
    EMRClinicalEventSerializer,
    EMRSerializer,
    PrescriptionSerializer,
    TreatmentRecordSerializer,
)


class DoctorProfileViewSet(ServiceBackedModelViewSet):
    serializer_class = DoctorProfileSerializer
    permission_classes = [IsAuthenticated]
    queryset = DoctorProfile.objects.select_related("user").all()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN):
            self.permission_denied(self.request, message="Only admins can create doctor profiles.")
        serializer.instance = ClinicService.create_doctor_profile(serializer.validated_data)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN):
            self.permission_denied(self.request, message="Only admins can update doctor profiles.")
        serializer.instance = ClinicService.update_doctor_profile(serializer.instance, serializer.validated_data)


class AppointmentViewSet(ServiceBackedModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]
    queryset = Appointment.objects.select_related("patient", "doctor__user", "booked_by").all()

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(doctor__user=user)
        if has_role(user, Roles.PATIENT):
            return queryset.filter(patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR, Roles.PATIENT):
            self.permission_denied(self.request, message="You cannot book clinic appointments.")
        serializer.instance = ClinicService.book_appointment(serializer.validated_data, actor=self.request.user)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR, Roles.PATIENT):
            self.permission_denied(self.request, message="You cannot update clinic appointments.")
        serializer.instance = ClinicService.update_appointment(
            serializer.instance,
            serializer.validated_data,
            actor=self.request.user,
        )


class EMRViewSet(ServiceBackedModelViewSet):
    serializer_class = EMRSerializer
    permission_classes = [IsAuthenticated]
    queryset = EMR.objects.select_related("patient", "primary_physician__user", "updated_by").all()

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(
                Q(primary_physician__user=user)
                | Q(treatment_records__doctor__user=user)
                | Q(patient__appointments__doctor__user=user)
            ).distinct()
        if has_role(user, Roles.PATIENT):
            return queryset.filter(patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only clinic staff can create EMRs.")
        serializer.instance = EMRService.create_emr(serializer.validated_data, created_by=self.request.user)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only clinic staff can update EMRs.")
        serializer.instance = EMRService.update_emr(serializer.instance, serializer.validated_data, updated_by=self.request.user)


class EMRClinicalEventViewSet(ServiceBackedModelViewSet):
    serializer_class = EMRClinicalEventSerializer
    permission_classes = [IsAuthenticated]
    queryset = EMRClinicalEvent.objects.select_related("emr__patient", "recorded_by").all()

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(
                Q(emr__primary_physician__user=user)
                | Q(emr__treatment_records__doctor__user=user)
                | Q(emr__patient__appointments__doctor__user=user)
            ).distinct()
        if has_role(user, Roles.PATIENT):
            return queryset.filter(emr__patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only clinic staff can create EMR events.")
        serializer.instance = EMRService.create_clinical_event(serializer.validated_data, recorded_by=self.request.user)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only clinic staff can update EMR events.")
        serializer.instance = EMRService.update_clinical_event(serializer.instance, serializer.validated_data)


class TreatmentRecordViewSet(ServiceBackedModelViewSet):
    serializer_class = TreatmentRecordSerializer
    permission_classes = [IsAuthenticated]
    queryset = TreatmentRecord.objects.select_related("patient", "emr", "doctor__user", "appointment").all()

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(doctor__user=user)
        if has_role(user, Roles.PATIENT):
            return queryset.filter(patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only doctors can create treatment records.")
        serializer.instance = ClinicService.create_treatment_record(serializer.validated_data, actor=self.request.user)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only doctors can update treatment records.")
        serializer.instance = ClinicService.update_treatment_record(
            serializer.instance,
            serializer.validated_data,
            actor=self.request.user,
        )

    @action(detail=True, methods=["post"])
    def sign(self, request, pk=None):
        if not has_role(request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(request, message="Only doctors can sign treatment records.")
        record = ClinicService.sign_treatment_record(self.get_object(), actor=request.user)
        return Response(TreatmentRecordSerializer(record).data, status=status.HTTP_200_OK)


class PrescriptionViewSet(ServiceBackedModelViewSet):
    serializer_class = PrescriptionSerializer
    permission_classes = [IsAuthenticated]
    queryset = Prescription.objects.select_related("patient", "doctor__user", "treatment_record").prefetch_related("items")

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN, Roles.PHARMACIST):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(doctor__user=user)
        if has_role(user, Roles.PATIENT):
            return queryset.filter(patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only doctors can issue prescriptions.")
        items_data = serializer.validated_data.pop("items", [])
        serializer.instance = ClinicService.create_prescription(
            serializer.validated_data,
            items_data,
            actor=self.request.user,
        )

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only doctors can update prescriptions.")
        serializer.instance = ClinicService.update_prescription(
            serializer.instance,
            serializer.validated_data,
            actor=self.request.user,
        )
