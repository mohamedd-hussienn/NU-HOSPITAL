from django.contrib import admin

from .models import Invoice, PaymentTransaction


class PaymentTransactionInline(admin.TabularInline):
    model = PaymentTransaction
    extra = 0


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ("invoice_number", "patient", "amount", "status", "due_at", "paid_at")
    search_fields = ("invoice_number", "patient__medical_record_number", "patient__first_name", "patient__last_name")
    list_filter = ("status",)
    inlines = [PaymentTransactionInline]
