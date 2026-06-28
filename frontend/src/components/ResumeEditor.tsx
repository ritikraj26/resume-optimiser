import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  Resume,
} from "../types";

interface Props {
  resume: Resume;
  onChange: (resume: Resume) => void;
}

/** Edit a comma/line based list as a single textarea. */
function ListField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <textarea
        rows={3}
        className="tag-input"
        placeholder={placeholder ?? "One item per line"}
        value={value.join("\n")}
        onChange={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean)
          )
        }
      />
      <div className="hint">One item per line.</div>
    </div>
  );
}

function BulletEditor({
  bullets,
  onChange,
}: {
  bullets: string[];
  onChange: (b: string[]) => void;
}) {
  return (
    <div className="field">
      <label>Bullet points</label>
      {bullets.map((b, i) => (
        <div className="bullet-row" key={i}>
          <textarea
            rows={2}
            value={b}
            onChange={(e) => {
              const next = [...bullets];
              next[i] = e.target.value;
              onChange(next);
            }}
          />
          <button
            type="button"
            className="icon-btn"
            title="Remove bullet"
            onClick={() => onChange(bullets.filter((_, idx) => idx !== i))}
          >
            ×
          </button>
        </div>
      ))}
      <button type="button" className="add-link" onClick={() => onChange([...bullets, ""])}>
        + Add bullet
      </button>
    </div>
  );
}

export default function ResumeEditor({ resume, onChange }: Props) {
  const update = (patch: Partial<Resume>) => onChange({ ...resume, ...patch });

  const updateExperience = (i: number, patch: Partial<ExperienceItem>) => {
    const next = [...resume.experience];
    next[i] = { ...next[i], ...patch };
    update({ experience: next });
  };
  const updateProject = (i: number, patch: Partial<ProjectItem>) => {
    const next = [...resume.projects];
    next[i] = { ...next[i], ...patch };
    update({ projects: next });
  };
  const updateEducation = (i: number, patch: Partial<EducationItem>) => {
    const next = [...resume.education];
    next[i] = { ...next[i], ...patch };
    update({ education: next });
  };

  return (
    <div className="card">
      {/* Header */}
      <div className="section-block">
        <h2>Header</h2>
        <div className="grid-2">
          <div className="field">
            <label>Full name</label>
            <input
              type="text"
              value={resume.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Professional title</label>
            <input
              type="text"
              value={resume.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Email</label>
            <input
              type="text"
              value={resume.contact.email}
              onChange={(e) =>
                update({ contact: { ...resume.contact, email: e.target.value } })
              }
            />
          </div>
          <div className="field">
            <label>Phone</label>
            <input
              type="text"
              value={resume.contact.phone}
              onChange={(e) =>
                update({ contact: { ...resume.contact, phone: e.target.value } })
              }
            />
          </div>
          <div className="field">
            <label>Location</label>
            <input
              type="text"
              value={resume.contact.location}
              onChange={(e) =>
                update({ contact: { ...resume.contact, location: e.target.value } })
              }
            />
          </div>
          <div className="field">
            <label>LinkedIn</label>
            <input
              type="text"
              value={resume.contact.linkedin}
              onChange={(e) =>
                update({ contact: { ...resume.contact, linkedin: e.target.value } })
              }
            />
          </div>
          <div className="field">
            <label>GitHub</label>
            <input
              type="text"
              value={resume.contact.github}
              onChange={(e) =>
                update({ contact: { ...resume.contact, github: e.target.value } })
              }
            />
          </div>
          <div className="field">
            <label>Website</label>
            <input
              type="text"
              value={resume.contact.website}
              onChange={(e) =>
                update({ contact: { ...resume.contact, website: e.target.value } })
              }
            />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="section-block">
        <h2>Summary</h2>
        <textarea
          rows={4}
          value={resume.summary}
          onChange={(e) => update({ summary: e.target.value })}
        />
      </div>

      {/* Skills */}
      <div className="section-block">
        <h2>Skills</h2>
        <ListField
          label="Skills"
          value={resume.skills}
          onChange={(skills) => update({ skills })}
        />
      </div>

      {/* Experience */}
      <div className="section-block">
        <h2>Experience</h2>
        {resume.experience.map((e, i) => (
          <div className="entry" key={i}>
            <div className="grid-2">
              <div className="field">
                <label>Title</label>
                <input
                  type="text"
                  value={e.title}
                  onChange={(ev) => updateExperience(i, { title: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>Company</label>
                <input
                  type="text"
                  value={e.company}
                  onChange={(ev) => updateExperience(i, { company: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>Start date</label>
                <input
                  type="text"
                  value={e.start_date}
                  onChange={(ev) => updateExperience(i, { start_date: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>End date</label>
                <input
                  type="text"
                  value={e.end_date}
                  onChange={(ev) => updateExperience(i, { end_date: ev.target.value })}
                />
              </div>
            </div>
            <BulletEditor
              bullets={e.bullets}
              onChange={(bullets) => updateExperience(i, { bullets })}
            />
            <button
              type="button"
              className="add-link"
              style={{ color: "var(--danger)" }}
              onClick={() =>
                update({ experience: resume.experience.filter((_, idx) => idx !== i) })
              }
            >
              Remove this role
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add-link"
          onClick={() =>
            update({
              experience: [
                ...resume.experience,
                {
                  title: "",
                  company: "",
                  location: "",
                  start_date: "",
                  end_date: "",
                  bullets: [],
                },
              ],
            })
          }
        >
          + Add experience
        </button>
      </div>

      {/* Projects */}
      <div className="section-block">
        <h2>Projects</h2>
        {resume.projects.map((p, i) => (
          <div className="entry" key={i}>
            <div className="grid-2">
              <div className="field">
                <label>Name</label>
                <input
                  type="text"
                  value={p.name}
                  onChange={(ev) => updateProject(i, { name: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>Link</label>
                <input
                  type="text"
                  value={p.link}
                  onChange={(ev) => updateProject(i, { link: ev.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                rows={2}
                value={p.description}
                onChange={(ev) => updateProject(i, { description: ev.target.value })}
              />
            </div>
            <ListField
              label="Tech used"
              value={p.tech}
              onChange={(tech) => updateProject(i, { tech })}
            />
            <BulletEditor
              bullets={p.bullets}
              onChange={(bullets) => updateProject(i, { bullets })}
            />
            <button
              type="button"
              className="add-link"
              style={{ color: "var(--danger)" }}
              onClick={() =>
                update({ projects: resume.projects.filter((_, idx) => idx !== i) })
              }
            >
              Remove this project
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add-link"
          onClick={() =>
            update({
              projects: [
                ...resume.projects,
                { name: "", description: "", tech: [], bullets: [], link: "" },
              ],
            })
          }
        >
          + Add project
        </button>
      </div>

      {/* Education */}
      <div className="section-block">
        <h2>Education</h2>
        {resume.education.map((ed, i) => (
          <div className="entry" key={i}>
            <div className="grid-2">
              <div className="field">
                <label>Degree</label>
                <input
                  type="text"
                  value={ed.degree}
                  onChange={(ev) => updateEducation(i, { degree: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>Institution</label>
                <input
                  type="text"
                  value={ed.institution}
                  onChange={(ev) => updateEducation(i, { institution: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>Start date</label>
                <input
                  type="text"
                  value={ed.start_date}
                  onChange={(ev) => updateEducation(i, { start_date: ev.target.value })}
                />
              </div>
              <div className="field">
                <label>End date</label>
                <input
                  type="text"
                  value={ed.end_date}
                  onChange={(ev) => updateEducation(i, { end_date: ev.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Details</label>
              <textarea
                rows={2}
                value={ed.details}
                onChange={(ev) => updateEducation(i, { details: ev.target.value })}
              />
            </div>
            <button
              type="button"
              className="add-link"
              style={{ color: "var(--danger)" }}
              onClick={() =>
                update({ education: resume.education.filter((_, idx) => idx !== i) })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add-link"
          onClick={() =>
            update({
              education: [
                ...resume.education,
                {
                  degree: "",
                  institution: "",
                  location: "",
                  start_date: "",
                  end_date: "",
                  details: "",
                },
              ],
            })
          }
        >
          + Add education
        </button>
      </div>

      {/* Certifications */}
      <div className="section-block">
        <h2>Certifications</h2>
        <ListField
          label="Certifications"
          value={resume.certifications}
          onChange={(certifications) => update({ certifications })}
        />
      </div>
    </div>
  );
}
