"""FastAPI application exposing resume optimization and PDF generation."""
from __future__ import annotations

import os
import re

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .gemini import GeminiError, optimize_resume
from .pdf_extract import PdfExtractionError, extract_text
from .pdf_render import render_pdf
from .schemas import OptimizeResponse, Resume

load_dotenv()

MAX_FILE_BYTES = 5 * 1024 * 1024  # 5 MB

app = FastAPI(title="Resume Optimizer API", version="1.0.0")

# Comma-separated list of allowed origins, e.g. "https://myapp.vercel.app".
# Defaults to "*" for local development.
_origins_env = os.getenv("ALLOWED_ORIGINS", "*")
_allowed_origins = [o.strip() for o in _origins_env.split(",") if o.strip()] or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/optimize", response_model=OptimizeResponse)
async def optimize(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    context: str = Form(""),
) -> OptimizeResponse:
    if resume.content_type not in ("application/pdf", "application/x-pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    file_bytes = await resume.read()
    if len(file_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File too large. Max size is 5 MB.")
    if not file_bytes:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    if not job_description.strip():
        raise HTTPException(status_code=400, detail="A job description is required.")

    try:
        resume_text = extract_text(file_bytes)
    except PdfExtractionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    try:
        result = optimize_resume(resume_text, job_description, context)
    except GeminiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return result


@app.post("/api/generate-pdf")
def generate_pdf(resume: Resume) -> StreamingResponse:
    try:
        pdf_bytes = render_pdf(resume)
    except Exception as exc:  # noqa: BLE001 - surface a clean message to the client
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {exc}") from exc

    safe_name = re.sub(r"[^A-Za-z0-9_-]+", "_", (resume.name or "resume").strip()) or "resume"
    filename = f"{safe_name}_resume.pdf"

    import io

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
