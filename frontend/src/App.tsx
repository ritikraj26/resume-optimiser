import { useState } from "react";
import UploadForm from "./components/UploadForm";
import ResumeEditor from "./components/ResumeEditor";
import { generatePdf, optimizeResume } from "./api/client";
import type { Resume } from "./types";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [notes, setNotes] = useState<string[]>([]);

  const handleOptimize = async (
    file: File,
    jobDescription: string,
    context: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const res = await optimizeResume(file, jobDescription, context);
      setResume(res.resume);
      setNotes(res.notes);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!resume) return;
    setDownloading(true);
    setError(null);
    try {
      const blob = await generatePdf(resume);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(resume.name || "resume").replace(/\s+/g, "_")}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const reset = () => {
    setResume(null);
    setNotes([]);
    setError(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Resume Optimizer</h1>
        <p>Tailor your resume to any job description in seconds.</p>
      </header>

      {error && <div className="error">{error}</div>}

      {!resume ? (
        <UploadForm onSubmit={handleOptimize} loading={loading} />
      ) : (
        <>
          {notes.length > 0 && (
            <div className="notes">
              <h3>What we optimized</h3>
              <ul>
                {notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          <ResumeEditor resume={resume} onChange={setResume} />

          <div className="sticky-bar">
            <button className="btn secondary" onClick={reset} disabled={downloading}>
              Start over
            </button>
            <button className="btn" onClick={handleDownload} disabled={downloading}>
              {downloading ? (
                <>
                  <span className="spinner" /> &nbsp;Generating PDF...
                </>
              ) : (
                "Download PDF"
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
