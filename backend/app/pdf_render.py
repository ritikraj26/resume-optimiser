"""Render a structured resume into a clean PDF using an HTML template + WeasyPrint."""
from __future__ import annotations

from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from weasyprint import HTML

from .schemas import Resume

_TEMPLATE_DIR = Path(__file__).parent / "templates"

_env = Environment(
    loader=FileSystemLoader(str(_TEMPLATE_DIR)),
    autoescape=select_autoescape(["html", "xml"]),
)


def render_pdf(resume: Resume) -> bytes:
    """Return the resume rendered as PDF bytes."""
    template = _env.get_template("resume.html")
    html_str = template.render(r=resume)
    return HTML(string=html_str).write_pdf()
