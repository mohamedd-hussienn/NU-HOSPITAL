from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.clinic.models import DoctorProfile
from apps.patients.models import Patient


User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "phone_number",
            "is_active",
            "is_verified",
            "date_joined",
        ]
        read_only_fields = ["id", "full_name", "date_joined"]


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    specialty = serializers.ChoiceField(
        choices=DoctorProfile.DentalSpecialties.choices,
        required=False,
        allow_blank=True,
        default=DoctorProfile.DentalSpecialties.GENERAL_DENTISTRY,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
            "role",
            "specialty",
            "phone_number",
            "is_active",
            "is_verified",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "is_active": {"required": False},
            "is_verified": {"required": False},
        }


class UserSelfSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "phone_number",
            "role",
            "is_verified",
            "date_joined",
        ]
        read_only_fields = ["id", "full_name", "role", "is_verified", "date_joined"]


class PatientSignupSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=120)
    last_name = serializers.CharField(max_length=120)
    date_of_birth = serializers.DateField()
    sex = serializers.ChoiceField(choices=Patient.Sex.choices)
    blood_type = serializers.ChoiceField(choices=Patient.BloodType.choices, required=False, default=Patient.BloodType.UNKNOWN)
    phone_number = serializers.CharField(max_length=32, required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_name = serializers.CharField(max_length=160, required=False, allow_blank=True)
    emergency_contact_phone = serializers.CharField(max_length=32, required=False, allow_blank=True)
    insurance_provider = serializers.CharField(max_length=160, required=False, allow_blank=True)
    insurance_policy_number = serializers.CharField(max_length=120, required=False, allow_blank=True)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value
