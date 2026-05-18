from django.contrib import admin

from .models import Patient


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("medical_record_number", "first_name", "last_name", "date_of_birth", "sex", "is_active")
    search_fields = ("medical_record_number", "first_name", "last_name", "phone_number", "email")
    list_filter = ("sex", "blood_type", "is_active")
