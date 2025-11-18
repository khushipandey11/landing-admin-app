from django.contrib import admin

from .models import Project, HappyClient, Newsletter, ContactForm


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at', 'updated_at')
    search_fields = ('name',)
    readonly_fields = ('created_at', 'updated_at')


@admin.register(HappyClient)
class HappyClientAdmin(admin.ModelAdmin):
    list_display = ['name', 'designation', 'created_at']
    search_fields = ['name', 'designation', 'description']
    list_filter = ['created_at']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Newsletter)
class NewsletterAdmin(admin.ModelAdmin):
    list_display = ['email', 'subscribed_at', 'is_active']
    search_fields = ['email']
    list_filter = ['is_active', 'subscribed_at']
    readonly_fields = ['subscribed_at']


@admin.register(ContactForm)
class ContactFormAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'email', 'mobile', 'city', 'submitted_at', 'is_read']
    search_fields = ['full_name', 'email', 'mobile', 'city']
    list_filter = ['is_read', 'submitted_at']
    readonly_fields = ['submitted_at']
