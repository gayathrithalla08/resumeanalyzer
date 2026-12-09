from django.conf import settings
from django.db import models

class ResumeAnalysis(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="resume_analyses")
    resume = models.FileField(upload_to="resumes/%Y/%m/")
    original_filename = models.CharField(max_length=255)
    job_title = models.CharField(max_length=150)
    job_description = models.TextField()
    extracted_text = models.TextField()
    resume_skills = models.JSONField(default=list)
    required_skills = models.JSONField(default=list)
    matched_skills = models.JSONField(default=list)
    missing_skills = models.JSONField(default=list)
    match_score = models.FloatField(default=0)
    recommendations = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.job_title} - {self.user}"


    def delete(self, *args, **kwargs):
        storage = self.resume.storage
        file_name = self.resume.name
        super().delete(*args, **kwargs)
        if file_name and storage.exists(file_name):
            storage.delete(file_name)
