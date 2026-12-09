
from pathlib import Path
from io import BytesIO
from pypdf import PdfReader

from django.contrib.auth import get_user_model
from django.db.models import Avg
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser

from .models import ResumeAnalysis
from .serializers import RegisterSerializer, ResumeAnalysisSerializer
from .skills import analyze_resume

User = get_user_model()
MAX_FILE_SIZE = 5 * 1024 * 1024


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
        })


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = ResumeAnalysis.objects.filter(user=request.user)
        average = qs.aggregate(avg=Avg("match_score"))["avg"] or 0
        recent = qs[:5]

        return Response({
            "total_analyses": qs.count(),
            "average_match_score": round(average, 2),
            "latest_analysis": ResumeAnalysisSerializer(
                recent,
                many=True,
                context={"request": request}
            ).data,
        })


class AnalysisListCreateView(generics.ListCreateAPIView):
    serializer_class = ResumeAnalysisSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return ResumeAnalysis.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        resume = request.FILES.get("resume")
        job_title = (request.data.get("job_title") or "").strip()
        job_description = (request.data.get("job_description") or "").strip()

        errors = {}

        if not resume:
            errors["resume"] = "Please upload a PDF resume."
        else:
            if Path(resume.name).suffix.lower() != ".pdf":
                errors["resume"] = "Only PDF files are supported."
            elif resume.size > MAX_FILE_SIZE:
                errors["resume"] = "File must be 5 MB or smaller."
            elif resume.size == 0:
                errors["resume"] = "The uploaded file is empty."

        if not job_title:
            errors["job_title"] = "Job title is required."

        if not job_description:
            errors["job_description"] = "Job description is required."
        elif len(job_description) < 30:
            errors["job_description"] = (
                "Please enter a more detailed job description "
                "(at least 30 characters)."
            )

        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        try:
            content = resume.read()

            # Extract text from the uploaded PDF using pypdf.
            pdf_reader = PdfReader(BytesIO(content))

            if pdf_reader.is_encrypted:
                return Response(
                    {"resume": "Password-protected PDFs are not supported."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            extracted_text = "\n".join(
                page.extract_text() or ""
                for page in pdf_reader.pages
            ).strip()

        except Exception:
            return Response(
                {"resume": "Could not read this PDF. Please upload a valid PDF file."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(extracted_text) < 20:
            return Response({
                "resume": (
                    "No selectable text was found. This may be a scanned PDF; "
                    "OCR is not included in this version."
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        result = analyze_resume(extracted_text, job_description)

        # Reset file pointer before saving the complete resume.
        resume.seek(0)

        analysis = ResumeAnalysis.objects.create(
            user=request.user,
            resume=resume,
            original_filename=Path(resume.name).name[:255],
            job_title=job_title[:150],
            job_description=job_description,
            extracted_text=extracted_text,
            **result,
        )

        serializer = self.get_serializer(analysis)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


class AnalysisDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = ResumeAnalysisSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ResumeAnalysis.objects.filter(user=self.request.user)
