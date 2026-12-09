from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import ResumeAnalysis

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "password", "password_confirm"]

    def validate(self, attrs):
        if attrs["password"] != attrs.pop("password_confirm"):
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class ResumeAnalysisSerializer(serializers.ModelSerializer):
    resume_url = serializers.SerializerMethodField()

    class Meta:
        model = ResumeAnalysis
        fields = [
            "id", "resume_url", "original_filename", "job_title", "job_description",
            "resume_skills", "required_skills", "matched_skills", "missing_skills",
            "match_score", "recommendations", "created_at"
        ]
        read_only_fields = fields

    def get_resume_url(self, obj):
        request = self.context.get("request")
        if not obj.resume:
            return None
        url = obj.resume.url
        return request.build_absolute_uri(url) if request else url
