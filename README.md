# AI-Powered Resume Analyzer & Job Matcher

A full-stack application built with React, Django REST Framework, MySQL, JWT authentication, PDF text extraction, and a Python skill-matching engine.

## Included features

- User registration and JWT login
- Protected dashboard and user-specific analysis history
- PDF resume upload (5 MB maximum)
- PDF text extraction with PyMuPDF
- Job description input and skill extraction
- Skill matching with aliases/synonyms
- Match percentage and matched/missing skill lists
- Rule-based recommendations
- View and delete previous analyses
- Dashboard statistics
- Responsive React interface
- MySQL configuration with SQLite fallback for quick local testing

> Important: The initial analyzer is a transparent, rule-based skill matcher, not a trained AI model or a guarantee of ATS/recruiter outcomes. It compares extracted skills and can be extended with embeddings/LLMs later. Scanned/image-only PDFs need OCR, which is not included in this starter release.

## Project structure

```text
AI_Resume_Analyzer/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/
│   └── analyzer/
└── frontend/
    ├── package.json
    ├── .env.example
    └── src/
```

## Requirements

- Python 3.10+
- Node.js 18+
- MySQL 8+ (optional for first run; SQLite fallback is enabled)
- Git (optional)

## 1. Backend setup (Windows PowerShell)

```powershell
cd backend
python -m venv venv
env/scripts/activate
python -m pip install -r requirements.txt
copy .env.example .env
```

For MySQL, create a database:

```sql
CREATE DATABASE resume_analyzer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Edit `backend/.env` and set:

```env
DB_ENGINE=mysql
DB_NAME=resume_analyzer
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

If you want to start quickly without MySQL, leave `DB_ENGINE=sqlite`.

Run migrations and start the server:

```powershell
python manage.py migrate
python manage.py runserver
```

Backend: http://127.0.0.1:8000/

## 2. Frontend setup

Open a second terminal:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend: http://localhost:5173/

The frontend expects the backend at `http://127.0.0.1:8000/api` by default.

## 3. How to use

1. Register an account.
2. Log in.
3. Open **New Analysis**.
4. Upload a text-based PDF resume.
5. Enter a job title and paste the job description.
6. Click **Analyze Resume**.
7. Review the match score, matched skills, missing skills and suggestions.
8. Open History to revisit or delete previous reports.

## API endpoints

All endpoints are prefixed with `/api/`.

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `auth/register/` | Create account | No |
| POST | `auth/token/` | Obtain JWT tokens | No |
| POST | `auth/token/refresh/` | Refresh access token | No |
| GET | `auth/me/` | Current user | Yes |
| GET | `dashboard/` | Dashboard statistics | Yes |
| GET | `analyses/` | List user's analyses | Yes |
| POST | `analyses/` | Create analysis | Yes |
| GET | `analyses/<id>/` | View one analysis | Yes |
| DELETE | `analyses/<id>/` | Delete analysis | Yes |

### Create analysis request

`multipart/form-data` fields:

- `resume`: PDF file
- `job_title`: Job role title
- `job_description`: Full job description

## Security and implementation notes

- Passwords are handled by Django's password hashing.
- API access uses JWT authentication.
- Each user can access only their own analysis records.
- Uploaded files are validated by extension, MIME type and size.
- Do not use the development `SECRET_KEY`, `DEBUG=True`, or permissive CORS settings in production.
- For production, configure HTTPS, secure cookies, storage permissions, backups, rate limits, and a proper secrets manager.
- Resume data is personal information. Explain retention/deletion practices to users before deploying publicly.

## Troubleshooting

- **MySQL connection error:** Check that MySQL is running, the database exists, and `.env` credentials are correct. Set `DB_ENGINE=sqlite` temporarily to test the application.
- **No text extracted:** The PDF may be scanned/image-only or protected. This version requires selectable text; OCR is a future enhancement.
- **CORS error:** Confirm the frontend runs at `http://localhost:5173` and `CORS_ALLOWED_ORIGINS` includes that origin.
- **401 response:** Log in again; the frontend stores JWT tokens in local storage for this development build.

## Future enhancements

- OCR for scanned resumes
- Semantic matching with sentence-transformers
- LLM-powered explanations with source-grounded output
- Resume section detection and formatting feedback
- Multiple resume versions
- Exportable PDF report
- Email notifications
- Admin analytics and audit logs
