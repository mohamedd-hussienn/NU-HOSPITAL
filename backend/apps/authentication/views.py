from django.contrib.auth import get_user_model
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from common.permissions import IsAdmin
from common.services.auth_service import AuthService

from .serializers import PatientSignupSerializer, UserCreateSerializer, UserSelfSerializer, UserSerializer


User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by("username")

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action == "register":
            return [AllowAny()]
        if self.action == "me":
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_superuser or self.request.user.role == "admin":
            return super().get_queryset()
        return super().get_queryset().filter(id=self.request.user.id)

    def perform_create(self, serializer):
        serializer.instance = AuthService.create_user(serializer.validated_data)

    def perform_update(self, serializer):
        serializer.instance = AuthService.update_user(serializer.instance, serializer.validated_data)

    @action(detail=False, methods=["get", "patch"], permission_classes=[IsAuthenticated])
    def me(self, request):
        if request.method.lower() == "patch":
            serializer = UserSelfSerializer(request.user, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            user = AuthService.update_user(request.user, serializer.validated_data)
            return Response(UserSelfSerializer(user).data)
        return Response(UserSelfSerializer(request.user).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=["post"], permission_classes=[AllowAny])
    def register(self, request):
        serializer = PatientSignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, patient = AuthService.register_patient(serializer.validated_data)
        return Response(
            {
                "user": UserSelfSerializer(user).data,
                "patient": str(patient.id),
                "medical_record_number": patient.medical_record_number,
            },
            status=status.HTTP_201_CREATED,
        )
