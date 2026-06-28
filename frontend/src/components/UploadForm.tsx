import { useRef, useState } from "react";

interface Props {
  onSubmit: (file: File, jobDescription: string, context: string) => void;
  loading: boolean;
}

export default function UploadForm({ onSubmit, loading }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [context, setContext] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pickFile = (f: File | undefined | null) => {
    if (!f) return;
    if (f.type !== "application/pdf") {
      alert("Please select a PDF file.");
      return;
    }
    setFile(f);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert("Please upload your resume PDF.");
      return;
    }
    if (!jd.trim()) {
      alert("Please paste the job description.");
      return;
    }
    onSubmit(file, jd, context);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="field">
        <label>Your resume (PDF)</label>
        <div
          className={`dropzone${dragging ? " drag" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pickFile(e.dataTransfer.files?.[0]);
          }}
        >
          {file ? (
            <span className="file-name">{file.name}</span>
          ) : (
            <span>Click to browse or drag &amp; drop your PDF here</span>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </div>
      </div>

      <div className="field">
        <label>Job description</label>
        <textarea
          rows={8}
          placeholder="Paste the full job description here..."
          value={jd}
          onChange={(e) => setJd(e.target.value)}
        />
      </div>

      <div className="field">
        <label>
          Additional context <span className="hint">(optional)</span>
        </label>
        <textarea
          rows={4}
          placeholder="e.g. Emphasize my XYZ project, highlight leadership experience, target a senior role..."
          value={context}
          onChange={(e) => setContext(e.target.value)}
        />
      </div>

      <button className="btn" type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner" /> &nbsp;Optimizing...
          </>
        ) : (
          "Optimize my resume"
        )}
      </button>
    </form>
  );
}
