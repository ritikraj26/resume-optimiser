"""Extract plain text from an uploaded PDF resume."""
from __future__ import annotations

import io

import pdfplumber

MAX_PAGES = 10


class PdfExtractionError(Exception):
    """Raised when the PDF cannot be read or contains no extractable text."""


def extract_text(file_bytes: bytes) -> str:
    """Return the concatenated text of a PDF.

    Raises PdfExtractionError for corrupt PDFs or scanned/image-only PDFs that
    yield no selectable text.
    """
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            pages = pdf.pages[:MAX_PAGES]
            parts = [page.extract_text() or "" for page in pages]
    except Exception as exc:  # pdfplumber/pdfminer raise a variety of errors
        raise PdfExtractionError(
            "Could not read the PDF. Please make sure it is a valid PDF file."
        ) from exc

    text = "\n".join(parts).strip()
    if len(text) < 30:
        raise PdfExtractionError(
            "We couldn't extract text from this PDF. It may be a scanned or "
            "image-based file. Please upload a text-based PDF."
        )
    return text
