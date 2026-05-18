from django.contrib import admin

from .models import (
    Appointment,
    DoctorProfile,
    EMR,
    EMRClinicalEvent,
    Prescription,
    PrescriptionItem,
    TreatmentRecord,
)


class PrescriptionItemInline(admin.TabularInline):
    model = PrescriptionItem
    extra = 0


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "license_number", "specialty", "department", "accepting_new_patients")
    search_fields = ("user__username", "user__first_name", "user__last_name", "license_number", "specialty")
    list_filter = ("specialty", "department", "accepting_new_patients")


@admin.register(EMR)
class EMRAdmin(admin.ModelAdmin):
    list_display = ("patient", "primary_physician", "last_reviewed_at", "updated_at")
    search_fields = ("patient__medical_record_number", "patient__first_name", "patient__last_name")


@admin.register(EMRClinicalEvent)
class EMRClinicalEventAdmin(admin.ModelAdmin):
    list_display = ("emr", "event_type", "title", "occurred_at")
    search_fields = ("title", "summary", "emr__patient__medical_record_number")
    list_filter = ("event_type", "source_app")


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "scheduled_start", "scheduled_end", "status")
    search_fields = ("patient__medical_record_number", "patient__first_name", "patient__last_name")
    list_filter = ("status", "doctor__specialty")


@admin.register(TreatmentRecord)
class TreatmentRecordAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "visit_datetime", "chief_complaint", "status")
    search_fields = ("patient__medical_record_number", "chief_complaint", "diagnosis_summary")
    list_filter = ("status", "doctor__specialty")


@admin.register(Prescription)
class PrescriptionAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "issued_at", "status")
    search_fields = ("patient__medical_record_number", "patient__first_name", "patient__last_name")
    list_filter = ("status",)
    inlines = [PrescriptionItemInline]
