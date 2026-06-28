import type { OptimizeResponse, Resume } from "../types";

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    return JSON.stringify(data);
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function optimizeResume(
  file: File,
  jobDescription: string,
  context: string
): Promise<OptimizeResponse> {
  const form = new FormData();
  form.append("resume", file);
  form.append("job_description", jobDescription);
  form.append("context", context);

  const res = await fetch(`${API_URL}/api/optimize`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}

export async function generatePdf(resume: Resume): Promise<Blob> {
  const res = await fetch(`${API_URL}/api/generate-pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(resume),
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.blob();
}
