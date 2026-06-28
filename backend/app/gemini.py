"""Google Gemini integration: turn raw resume text + a job description into a
structured, optimized resume."""
from __future__ import annotations

import json
import os

import google.generativeai as genai

from .schemas import OptimizeResponse, Resume

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

_SYSTEM_INSTRUCTION = """You are an expert technical resume writer and career coach.
You rewrite a candidate's existing resume so it is tailored to a specific job
description, while staying strictly truthful. You never invent employers, degrees,
job titles, dates, or experience the candidate does not have. You may rephrase,
reorder, emphasize relevant achievements, mirror keywords from the job description
where the candidate genuinely has that experience, and tighten bullet points into
strong action-oriented statements with measurable impact where possible.
"""

_PROMPT_TEMPLATE = """Rewrite and optimize the following resume for the target job.

# TARGET JOB DESCRIPTION
{job_description}

# ADDITIONAL CONTEXT FROM THE CANDIDATE (optional)
{extra_context}

# CANDIDATE'S CURRENT RESUME (raw extracted text)
{resume_text}

# INSTRUCTIONS
- Tailor the summary, skills ordering, and experience/project bullets to match the
  job description's priorities and keywords, but ONLY using the candidate's real
  background. Do not fabricate anything.
- Prioritize and surface the most relevant experience and projects for this role.
- If the candidate listed specific projects to include in the additional context,
  make sure those are present and well-described.
- Convert weak bullets into strong, concise, action-verb-led statements with
  quantified impact when the numbers exist in the source.
- Keep skills truthful; you may reorder them to put the most relevant first.
- Fill the structured fields. Use empty strings/arrays for anything unknown.
- In "notes", briefly list (3-6 short bullets) the key changes you made so the
  candidate understands what was optimized.

Return the result strictly in the required JSON schema.
"""

_RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "resume": {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "title": {"type": "string"},
                "contact": {
                    "type": "object",
                    "properties": {
                        "email": {"type": "string"},
                        "phone": {"type": "string"},
                        "location": {"type": "string"},
                        "linkedin": {"type": "string"},
                        "github": {"type": "string"},
                        "website": {"type": "string"},
                    },
                },
                "summary": {"type": "string"},
                "skills": {"type": "array", "items": {"type": "string"}},
                "experience": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {"type": "string"},
                            "company": {"type": "string"},
                            "location": {"type": "string"},
                            "start_date": {"type": "string"},
                            "end_date": {"type": "string"},
                            "bullets": {"type": "array", "items": {"type": "string"}},
                        },
                    },
                },
                "projects": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string"},
                            "description": {"type": "string"},
                            "tech": {"type": "array", "items": {"type": "string"}},
                            "bullets": {"type": "array", "items": {"type": "string"}},
                            "link": {"type": "string"},
                        },
                    },
                },
                "education": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "degree": {"type": "string"},
                            "institution": {"type": "string"},
                            "location": {"type": "string"},
                            "start_date": {"type": "string"},
                            "end_date": {"type": "string"},
                            "details": {"type": "string"},
                        },
                    },
                },
                "certifications": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["name", "summary", "skills", "experience"],
        },
        "notes": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["resume", "notes"],
}


class GeminiError(Exception):
    """Raised when the model call fails or returns unusable output."""


def _configure() -> None:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise GeminiError(
            "GEMINI_API_KEY is not set on the server. Add it to the environment."
        )
    genai.configure(api_key=api_key)


def optimize_resume(
    resume_text: str, job_description: str, extra_context: str = ""
) -> OptimizeResponse:
    """Call Gemini and return a validated OptimizeResponse."""
    _configure()

    model = genai.GenerativeModel(
        MODEL_NAME,
        system_instruction=_SYSTEM_INSTRUCTION,
    )

    prompt = _PROMPT_TEMPLATE.format(
        job_description=job_description.strip() or "(none provided)",
        extra_context=extra_context.strip() or "(none provided)",
        resume_text=resume_text.strip(),
    )

    try:
        response = model.generate_content(
            prompt,
            generation_config={
                "response_mime_type": "application/json",
                "response_schema": _RESPONSE_SCHEMA,
                "temperature": 0.4,
            },
        )
    except Exception as exc:
        raise GeminiError(f"The AI request failed: {exc}") from exc

    raw = (response.text or "").strip()
    if not raw:
        raise GeminiError("The AI returned an empty response. Please try again.")

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise GeminiError("The AI returned malformed data. Please try again.") from exc

    try:
        resume = Resume.model_validate(data.get("resume", {}))
        notes = [str(n) for n in data.get("notes", []) if str(n).strip()]
    except Exception as exc:
        raise GeminiError(f"The AI response did not match the expected format: {exc}") from exc

    return OptimizeResponse(resume=resume, notes=notes)
