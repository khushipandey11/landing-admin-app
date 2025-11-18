from rest_framework import serializers

from .models import Project, HappyClient, Newsletter, ContactForm


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ['id', 'name', 'description', 'image', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class HappyClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = HappyClient
        fields = ['id', 'name', 'designation', 'description', 'image', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Newsletter
        fields = ['id', 'email', 'subscribed_at', 'is_active']
        read_only_fields = ['id', 'subscribed_at']


class ContactFormSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactForm
        fields = ['id', 'full_name', 'email', 'mobile', 'city', 'message', 'submitted_at', 'is_read']
        read_only_fields = ['id', 'submitted_at', 'is_read']





