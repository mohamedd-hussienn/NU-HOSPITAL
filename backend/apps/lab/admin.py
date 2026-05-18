from django.contrib import admin

from .models import LabRequest, LabRequestTest, LabResult


class LabRequestTestInline(admin.TabularInline):
    model = LabRequestTest
    extra = 0


@admin.register(LabRequest)
class LabRequestAdmin(admin.ModelAdmin):
    list_display = ("patient", "requested_by", "priority", "status", "requested_at")
    search_fields = ("patient__medical_record_number", "patient__first_name", "patient__last_name")
    list_filter = ("priority", "status")
    inlines = [LabRequestTestInline]


@admin.register(LabResult)
class LabResultAdmin(admin.ModelAdmin):
    list_display = ("result_title", "request", "status", "abnormal_flag", "released_at")
    search_fields = ("result_title", "summary", "request__patient__medical_record_number")
    list_filter = ("status", "abnormal_flag")
