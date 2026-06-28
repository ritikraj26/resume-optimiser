# Resume Optimizer

Upload your resume (PDF) + a job description, and an AI (Google Gemini) rewrites
and tailors your resume to the role. Review and edit the result, then download a
clean, professionally formatted PDF.

- **Frontend:** React + Vite + TypeScript (deploy to Vercel)
- **Backend:** FastAPI (Python) with Gemini, pdfplumber, WeasyPrint (deploy to Render)
- **No accounts, no data storage** — files are processed in memory and discarded.

---

## Project structure

```
resume-optimiser/
├── backend/                 # FastAPI service
│   ├── app/
│   │   ├── main.py          # API routes: /api/optimize, /api/generate-pdf
│   │   ├── schemas.py       # Pydantic resume model
│   │   ├── pdf_extract.py   # PDF -> text (pdfplumber)
│   │   ├── gemini.py        # Gemini call -> structured resume JSON
│   │   ├── pdf_render.py    # structured resume -> PDF (WeasyPrint)
│   │   └── templates/resume.html
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # React app
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/UploadForm.tsx, ResumeEditor.tsx
│   │   └── api/client.ts
│   ├── package.json
│   └── .env.example
└── render.yaml              # Render blueprint for the backend
```

---

## 1. Get a Gemini API key

Create a free key at <https://aistudio.google.com/app/apikey>.

---

## 2. Run locally

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then edit .env and set GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```

> **macOS note:** WeasyPrint needs system libraries. If PDF generation fails,
> install them with `brew install pango gdk-pixbuf libffi`.
> On Linux: `sudo apt-get install libpango-1.0-0 libpangocairo-1.0-0 libcairo2 libgdk-pixbuf-2.0-0`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env               # VITE_API_URL=http://localhost:8000
npm run dev
```

Open the printed URL (usually <http://localhost:5173>).

---

## 3. Deploy

### Backend → Render

1. Push this repo to GitHub.
2. In Render, click **New → Blueprint** and select the repo. It reads `render.yaml`
   and builds the backend from `backend/Dockerfile` (WeasyPrint deps included).
3. Set environment variables on the service:
   - `GEMINI_API_KEY` — your key
   - `ALLOWED_ORIGINS` — your Vercel URL, e.g. `https://your-app.vercel.app`
4. Deploy. Note the service URL, e.g. `https://resume-optimiser-api.onrender.com`.

> The free Render tier sleeps when idle; the first request after a while takes a
> few seconds to wake up.

### Frontend → Vercel

1. In Vercel, **New Project** → import the repo.
2. Set **Root Directory** to `frontend`.
3. Add an environment variable:
   - `VITE_API_URL` — your Render backend URL (no trailing slash)
4. Deploy.

After the frontend is live, make sure `ALLOWED_ORIGINS` on Render matches the
Vercel domain, then redeploy the backend.

---

## API

| Method | Endpoint            | Body                                              | Returns            |
| ------ | ------------------- | ------------------------------------------------- | ------------------ |
| GET    | `/api/health`       | —                                                 | `{ "status": "ok" }` |
| POST   | `/api/optimize`     | multipart: `resume` (PDF), `job_description`, `context` | optimized resume JSON + notes |
| POST   | `/api/generate-pdf` | JSON resume                                       | PDF file           |

---

## Notes & limits

- Max upload size: 5 MB. Scanned/image-only PDFs are rejected (no OCR).
- The AI is instructed not to fabricate experience, but always review the output.
- Default model is `gemini-1.5-flash` (fast/cheap). Set `GEMINI_MODEL=gemini-1.5-pro`
  for higher quality.
