from rest_framework.permissions import BasePermission, SAFE_METHODS


class Roles:
    PATIENT = "patient"
    DOCTOR = "doctor"
    PHARMACIST = "pharmacist"
    LAB_TECHNICIAN = "lab_technician"
    ADMIN = "admin"


def has_role(user, *roles: str) -> bool:
    return bool(user and user.is_authenticated and (user.is_superuser or user.role in roles))


def is_admin(user) -> bool:
    return has_role(user, Roles.ADMIN)


class IsAdmin(BasePermission):
    def has_permission(self, request, view) -> bool:
        return is_admin(request.user)


class IsDoctor(BasePermission):
    def has_permission(self, request, view) -> bool:
        return has_role(request.user, Roles.DOCTOR)


class IsPharmacist(BasePermission):
    def has_permission(self, request, view) -> bool:
        return has_role(request.user, Roles.PHARMACIST)


class IsLabTechnician(BasePermission):
    def has_permission(self, request, view) -> bool:
        return has_role(request.user, Roles.LAB_TECHNICIAN)


class IsHealthcareWorker(BasePermission):
    def has_permission(self, request, view) -> bool:
        return has_role(
            request.user,
            Roles.DOCTOR,
            Roles.PHARMACIST,
            Roles.LAB_TECHNICIAN,
            Roles.ADMIN,
        )


class PatientOwnsObjectOrHealthcareWorker(BasePermission):
    def has_object_permission(self, request, view, obj) -> bool:
        if is_admin(request.user):
            return True
        patient = getattr(obj, "patient", obj)
        patient_user = getattr(patient, "user", None)
        if request.method in SAFE_METHODS and patient_user_id(patient_user) == request.user.id:
            return True
        return has_role(request.user, Roles.DOCTOR, Roles.PHARMACIST, Roles.LAB_TECHNICIAN)


def patient_user_id(user):
    return getattr(user, "id", None)
