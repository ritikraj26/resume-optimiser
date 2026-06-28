"""Pydantic models describing the structured resume produced by the optimizer."""
from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


class ContactInfo(BaseModel):
    email: Optional[str] = ""
    phone: Optional[str] = ""
    location: Optional[str] = ""
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    website: Optional[str] = ""


class ExperienceItem(BaseModel):
    title: str = ""
    company: str = ""
    location: Optional[str] = ""
    start_date: Optional[str] = ""
    end_date: Optional[str] = ""
    bullets: List[str] = Field(default_factory=list)


class ProjectItem(BaseModel):
    name: str = ""
    description: Optional[str] = ""
    tech: List[str] = Field(default_factory=list)
    bullets: List[str] = Field(default_factory=list)
    link: Optional[str] = ""


class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    location: Optional[str] = ""
    start_date: Optional[str] = ""
    end_date: Optional[str] = ""
    details: Optional[str] = ""


class Resume(BaseModel):
    """The canonical resume structure used across optimize and PDF generation."""

    name: str = ""
    title: Optional[str] = ""
    contact: ContactInfo = Field(default_factory=ContactInfo)
    summary: Optional[str] = ""
    skills: List[str] = Field(default_factory=list)
    experience: List[ExperienceItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)


class OptimizeResponse(BaseModel):
    resume: Resume
    notes: List[str] = Field(
        default_factory=list,
        description="Short explanations of the key changes made for the user.",
    )
