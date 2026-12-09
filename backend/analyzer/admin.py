from django.contrib import admin
from .models import ResumeAnalysis

@admin.register(ResumeAnalysis)
class ResumeAnalysisAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "job_title", "match_score", "created_at")
    list_filter = ("created_at",)
    search_fields = ("user__username", "job_title", "original_filename")
    readonly_fields = ("created_at",)
