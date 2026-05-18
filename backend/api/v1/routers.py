from rest_framework.routers import DefaultRouter

from apps.authentication.views import UserViewSet
from apps.clinic.views import (
    AppointmentViewSet,
    DoctorProfileViewSet,
    EMRClinicalEventViewSet,
    EMRViewSet,
    PrescriptionViewSet,
    TreatmentRecordViewSet,
)
from apps.lab.views import LabRequestViewSet, LabResultViewSet
from apps.patients.views import PatientViewSet
from apps.payments.views import InvoiceViewSet, PaymentTransactionViewSet


router = DefaultRouter()
router.register("auth/users", UserViewSet, basename="users")
router.register("patients", PatientViewSet, basename="patients")
router.register("clinic/doctors", DoctorProfileViewSet, basename="clinic-doctors")
router.register("clinic/appointments", AppointmentViewSet, basename="clinic-appointments")
router.register("clinic/emrs", EMRViewSet, basename="clinic-emrs")
router.register("clinic/emr-events", EMRClinicalEventViewSet, basename="clinic-emr-events")
router.register("clinic/treatments", TreatmentRecordViewSet, basename="clinic-treatments")
router.register("clinic/prescriptions", PrescriptionViewSet, basename="clinic-prescriptions")
router.register("lab/requests", LabRequestViewSet, basename="lab-requests")
router.register("lab/results", LabResultViewSet, basename="lab-results")
router.register("payments/invoices", InvoiceViewSet, basename="payment-invoices")
router.register("payments/transactions", PaymentTransactionViewSet, basename="payment-transactions")
