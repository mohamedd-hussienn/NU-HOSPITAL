from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import Roles, has_role
from common.services.lab_service import LabService
from common.viewsets import ServiceBackedModelViewSet

from .models import LabRequest, LabResult
from .serializers import LabRequestSerializer, LabResultSerializer


class LabRequestViewSet(ServiceBackedModelViewSet):
    serializer_class = LabRequestSerializer
    permission_classes = [IsAuthenticated]
    queryset = LabRequest.objects.select_related(
        "patient",
        "treatment_record",
        "requested_by__user",
        "created_by",
    ).prefetch_related("tests")

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(requested_by__user=user)
        if has_role(user, Roles.PATIENT):
            return queryset.filter(patient__user=user)
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.DOCTOR):
            self.permission_denied(self.request, message="Only doctors can create lab requests.")
        tests_data = serializer.validated_data.pop("tests", [])
        serializer.instance = LabService.create_request(
            serializer.validated_data,
            tests_data,
            actor=self.request.user,
        )

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            self.permission_denied(self.request, message="Only lab staff can update diagnostic requests.")
        serializer.instance = LabService.update_request(serializer.instance, serializer.validated_data)

    @action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        if not has_role(request.user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            self.permission_denied(request, message="Only lab staff can accept lab requests.")
        lab_request = LabService.accept_request(self.get_object(), actor=request.user)
        return Response(LabRequestSerializer(lab_request).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"])
    def start(self, request, pk=None):
        if not has_role(request.user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            self.permission_denied(request, message="Only lab staff can start lab requests.")
        lab_request = LabService.start_request(self.get_object(), actor=request.user)
        return Response(LabRequestSerializer(lab_request).data, status=status.HTTP_200_OK)


class LabResultViewSet(ServiceBackedModelViewSet):
    serializer_class = LabResultSerializer
    permission_classes = [IsAuthenticated]
    queryset = LabResult.objects.select_related(
        "request__patient",
        "request__requested_by__user",
        "test",
        "performed_by",
        "verified_by",
    )

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if has_role(user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            return queryset
        if has_role(user, Roles.DOCTOR):
            return queryset.filter(request__requested_by__user=user)
        if has_role(user, Roles.PATIENT):
            return queryset.filter(request__patient__user=user, status="final")
        return queryset.none()

    def perform_create(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            self.permission_denied(self.request, message="Only lab staff can upload diagnostic results.")
        serializer.instance = LabService.create_result(serializer.validated_data, actor=self.request.user)

    def perform_update(self, serializer):
        if not has_role(self.request.user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            self.permission_denied(self.request, message="Only lab staff can update diagnostic results.")
        serializer.instance = LabService.update_result(
            serializer.instance,
            serializer.validated_data,
            actor=self.request.user,
        )

    @action(detail=True, methods=["post"])
    def finalize(self, request, pk=None):
        if not has_role(request.user, Roles.ADMIN, Roles.LAB_TECHNICIAN):
            self.permission_denied(request, message="Only lab staff can finalize diagnostic results.")
        result = LabService.finalize_result(self.get_object(), actor=request.user)
        return Response(LabResultSerializer(result).data, status=status.HTTP_200_OK)
