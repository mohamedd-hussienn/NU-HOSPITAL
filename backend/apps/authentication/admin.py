# from django.contrib import admin
# from django.contrib.auth.admin import UserAdmin

# from .models import User


# @admin.register(User)
# class HealthcareUserAdmin(UserAdmin):
#     fieldsets = UserAdmin.fieldsets + (
#         ("Healthcare Access", {"fields": ("role", "phone_number", "is_verified")}),
#     )
#     add_fieldsets = UserAdmin.add_fieldsets + (
#         ("Healthcare Access", {"fields": ("role", "email", "phone_number")}),
#     )
#     list_display = ("username", "email", "role", "is_active", "is_verified")
#     list_filter = ("role", "is_active", "is_verified")


from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class HealthcareUserAdmin(UserAdmin):
    model = User

    list_display = (
        "username",
        "email",
        "role",
        "is_active",
        "is_verified",
    )

    list_filter = (
        "role",
        "is_active",
        "is_verified",
    )

    fieldsets = (
        (None, {"fields": ("username", "password")}),
        ("Personal info", {
            "fields": (
                "first_name",
                "last_name",
                "email",
                "phone_number",
            )
        }),
        ("Healthcare Access", {
            "fields": (
                "role",
                "is_verified",
            )
        }),
        ("Permissions", {
            "fields": (
                "is_active",
                "is_staff",
                "is_superuser",
                "groups",
                "user_permissions",
            )
        }),
        ("Important dates", {
            "fields": ("last_login", "date_joined")
        }),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": (
                "username",
                "email",
                "password1",
                "password2",
                "role",
                "phone_number",
            ),
        }),
    )

    search_fields = ("username", "email")
    ordering = ("username",)