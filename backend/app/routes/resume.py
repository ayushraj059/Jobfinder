from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import shutil
import os
from datetime import datetime
import zipfile
import xml.etree.ElementTree as ET
import re

router = APIRouter()

UPLOAD_DIR = "uploads/resumes"
os.makedirs(UPLOAD_DIR, exist_ok=True)

SKILL_LIBRARY = [
    "python", "java", "javascript", "typescript", "react", "angular", "vue", "node", "node.js",
    "django", "flask", "fastapi", "spring", "sql", "mysql", "postgresql", "mongodb", "redis",
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "jenkins", "git",
    "html", "css", "tailwind", "bootstrap", "machine learning", "data analysis",
    "nlp", "pandas", "numpy", "scikit-learn", "communication", "leadership", "project management"
]

ROLE_RULES = {
    "Data Scientist": {"machine learning", "data analysis", "python", "nlp", "pandas", "numpy"},
    "Backend Engineer": {"python", "java", "node", "node.js", "fastapi", "django", "flask", "sql", "postgresql", "mongodb"},
    "Frontend Engineer": {"javascript", "typescript", "react", "angular", "vue", "html", "css", "tailwind", "bootstrap"},
    "DevOps Engineer": {"aws", "azure", "gcp", "docker", "kubernetes", "terraform", "jenkins"},
    "Full Stack Developer": {"javascript", "typescript", "react", "node", "node.js", "sql", "mongodb", "python"},
}


def _extract_text_from_docx(file_path: str) -> str:
    try:
        with zipfile.ZipFile(file_path) as docx_zip:
            with docx_zip.open("word/document.xml") as doc_xml:
                xml_data = doc_xml.read()
        root = ET.fromstring(xml_data)
        text_chunks = [node.text for node in root.iter() if node.text]
        return " ".join(text_chunks)
    except Exception:
        return ""


def _extract_text_best_effort(file_path: str, ext: str) -> str:
    if ext == ".docx":
        return _extract_text_from_docx(file_path)

    # Best-effort fallback for pdf/doc/txt.
    try:
        with open(file_path, "rb") as f:
            raw = f.read()
        return raw.decode("utf-8", errors="ignore")
    except Exception:
        return ""


def _extract_email(text: str) -> str:
    match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text or "")
    return match.group(0) if match else "Not found"


def _extract_name(file_name: str, text: str) -> str:
    first_line = (text or "").strip().splitlines()[0:1]
    if first_line:
        candidate = first_line[0].strip()
        if 1 < len(candidate.split()) <= 4 and len(candidate) <= 60:
            return candidate
    stem = os.path.splitext(os.path.basename(file_name))[0]
    stem = re.sub(r"[_-]+", " ", stem)
    return stem[:60] or "Candidate"


def _extract_skills(text: str) -> List[str]:
    text_lower = (text or "").lower()
    found = []
    for skill in SKILL_LIBRARY:
        if skill in text_lower:
            found.append(skill)
    deduped = []
    seen = set()
    for skill in found:
        if skill not in seen:
            seen.add(skill)
            deduped.append(skill)
    return deduped[:20]


def _recommended_roles(skills: List[str]) -> List[str]:
    skill_set = set(skills)
    scored = []
    for role, rule_skills in ROLE_RULES.items():
        overlap = len(skill_set.intersection(rule_skills))
        scored.append((role, overlap))
    scored.sort(key=lambda x: x[1], reverse=True)
    roles = [role for role, score in scored if score > 0]
    return roles[:4] or ["Software Engineer", "Backend Engineer", "Full Stack Developer"]


def _skill_match_summary(skills: List[str]) -> dict:
    tech_count = len(skills)
    technical = min(95, 35 + tech_count * 5)
    communication = 70 if "communication" in skills else 55
    leadership = 72 if "leadership" in skills else 50
    return {
        "technical": technical,
        "leadership": leadership,
        "communication": communication,
    }

@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    try:
        # Validate file type
        if file.content_type not in ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
            raise HTTPException(status_code=400, detail="Invalid file type. Please upload PDF or Word document.")
        
        # Save file locally (simulation of storage)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        ext = os.path.splitext(file.filename or "")[1].lower()
        extracted_text = _extract_text_best_effort(file_path, ext)
        extracted_skills = _extract_skills(extracted_text)
        suggested_roles = _recommended_roles(extracted_skills)
        name = _extract_name(file.filename or "", extracted_text)
        email = _extract_email(extracted_text)
        location = "Remote"

        return {
            "success": True,
            "filename": file.filename,
            "stored_path": file_path,
            "analysis": {
                "name": name,
                "email": email,
                "location": location,
                "skills": extracted_skills,
                "experience": [],
                "education": {},
                "recommendedRoles": suggested_roles,
                "skillMatch": _skill_match_summary(extracted_skills),
                "textLength": len(extracted_text),
                "skillsDetected": len(extracted_skills),
            },
        }
        
    except Exception as e:
        print(f"Resume upload error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to process resume")
