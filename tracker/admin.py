from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Category, LearningTopic, LearningTrack, User, WorklogEntry


@admin.register(User)
class TrackerUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Tracker profile', {'fields': ('role', 'department', 'phone', 'is_email_verified')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Tracker profile', {'fields': ('role', 'department', 'phone', 'is_email_verified')}),
    )
    list_display = UserAdmin.list_display + ('role', 'department')


admin.site.register(Category)
admin.site.register(LearningTrack)
admin.site.register(LearningTopic)
admin.site.register(WorklogEntry)
