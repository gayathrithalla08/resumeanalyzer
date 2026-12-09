import re

# Canonical skill names mapped to common spellings and aliases.
SKILL_ALIASES = {
    "Python": ["python", "python3"],
    "JavaScript": ["javascript", "js", "ecmascript"],
    "TypeScript": ["typescript", "ts"],
    "Java": ["java"],
    "C": ["c programming", " c "],
    "C++": ["c++"],
    "C#": ["c#", "c sharp"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "React": ["react", "react.js", "reactjs"],
    "Angular": ["angular", "angularjs"],
    "Vue": ["vue", "vue.js", "vuejs"],
    "Node.js": ["node.js", "nodejs", "node js"],
    "Express": ["express", "express.js", "expressjs"],
    "Django": ["django"],
    "Flask": ["flask"],
    "FastAPI": ["fastapi", "fast api"],
    "REST API": ["rest api", "restful api", "restful services"],
    "GraphQL": ["graphql"],
    "SQL": ["sql"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo db"],
    "SQLite": ["sqlite"],
    "Redis": ["redis"],
    "Git": ["git"],
    "GitHub": ["github"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure", "microsoft azure"],
    "GCP": ["gcp", "google cloud platform"],
    "Linux": ["linux"],
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning"],
    "NLP": ["natural language processing", "nlp"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Power BI": ["power bi"],
    "Excel": ["excel", "ms excel"],
    "Tableau": ["tableau"],
    "Selenium": ["selenium"],
    "Pytest": ["pytest"],
    "Postman": ["postman"],
    "Figma": ["figma"],
    "Agile": ["agile"],
    "Communication": ["communication skills", "communication"],
    "Problem Solving": ["problem solving", "problem-solving"],
}

def _contains_term(text, term):
    # Word boundaries prevent e.g. "java" matching "javascript".
    escaped = re.escape(term.strip())
    if not escaped:
        return False
    pattern = r"(?<![a-z0-9+#])" + escaped + r"(?![a-z0-9+#])"
    return re.search(pattern, text, flags=re.IGNORECASE) is not None

def extract_skills(text):
    normalized = " " + re.sub(r"\s+", " ", (text or "").lower()) + " "
    found = []
    for canonical, aliases in SKILL_ALIASES.items():
        if any(_contains_term(normalized, alias) for alias in aliases):
            found.append(canonical)
    return sorted(found)

def analyze_resume(resume_text, job_description):
    resume_skills = extract_skills(resume_text)
    required_skills = extract_skills(job_description)

    if not required_skills:
        score = 0.0
        matched, missing = [], []
        recommendations = [
            "The job description did not contain recognizable skills from the current skill dictionary.",
            "Add specific technical skills and responsibilities to the job description, then analyze again.",
        ]
    else:
        resume_set = set(resume_skills)
        matched = [skill for skill in required_skills if skill in resume_set]
        missing = [skill for skill in required_skills if skill not in resume_set]
        score = round((len(matched) / len(required_skills)) * 100, 2)
        recommendations = []
        if missing:
            recommendations.append("Review these job requirements and add genuine experience only where applicable: " + ", ".join(missing) + ".")
        if not any(x in resume_skills for x in ["Django", "Flask", "FastAPI"]):
            recommendations.append("If you have backend framework experience, describe the framework and what you built with it.")
        if not any(x in resume_skills for x in ["MySQL", "PostgreSQL", "MongoDB", "SQLite"]):
            recommendations.append("If applicable, add database technologies and explain how you used them in projects.")
        if not any(x in resume_skills for x in ["Git", "GitHub"]):
            recommendations.append("If you use version control, include Git/GitHub and link relevant repositories.")
        if not recommendations:
            recommendations.append("Your resume contains all recognized skills in this job description. Review project impact, experience evidence and formatting.")
        recommendations.append("Tailor your project descriptions to demonstrate the required skills with concrete contributions and outcomes.")
    return {
        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "matched_skills": matched,
        "missing_skills": missing,
        "match_score": score,
        "recommendations": recommendations,
    }
