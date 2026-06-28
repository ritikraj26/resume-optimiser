export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  bullets: string[];
}

export interface ProjectItem {
  name: string;
  description: string;
  tech: string[];
  bullets: string[];
  link: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  start_date: string;
  end_date: string;
  details: string;
}

export interface Resume {
  name: string;
  title: string;
  contact: ContactInfo;
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: string[];
}

export interface OptimizeResponse {
  resume: Resume;
  notes: string[];
}
