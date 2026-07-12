/**
 * ResumePreview
 *
 * Pure-presentational component.  Receives a single `data` prop (the resume
 * state object from ResumeBuilder) and renders an ATS-friendly, print-ready
 * single-column resume inside a white A4-proportioned container.
 *
 * It intentionally uses only inline styles + a handful of hard-coded Tailwind
 * classes so that html2pdf.js can capture it faithfully — Tailwind's JIT
 * purging can strip classes that only appear inside this component at print
 * time when the DOM snapshot is taken by html2canvas.
 */

const sectionHeading = {
  fontSize: '10px',
  fontWeight: '700',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: '#1e3a5f',
  borderBottom: '1.5px solid #1e3a5f',
  paddingBottom: '3px',
  marginBottom: '8px',
  marginTop: '14px',
};

const labelStyle = {
  fontSize: '10px',
  color: '#374151',
  lineHeight: '1.5',
};

const boldLabel = { ...labelStyle, fontWeight: '600' };

/** Strips HTML tags produced by react-quill for plain-text PDF output */
const stripHtml = (html = '') =>
  html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

const ResumePreview = ({ data }) => {
  const p = data.personalInfo;
  const hasContact =
    p.email || p.phone || p.location || p.linkedinUrl || p.githubUrl || p.portfolioUrl;

  return (
    <div
      id="resume-preview-target"
      style={{
        fontFamily: "'Arial', 'Helvetica', sans-serif",
        fontSize: '10px',
        color: '#111827',
        backgroundColor: '#ffffff',
        width: '100%',
        maxWidth: '794px',
        margin: '0 auto',
        padding: '36px 40px',
        boxSizing: 'border-box',
        lineHeight: '1.45',
      }}
    >
      {/* ── NAME & CONTACT ─────────────────────────────────────────────── */}
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <h1
          style={{
            fontSize: '20px',
            fontWeight: '800',
            color: '#1e3a5f',
            letterSpacing: '0.04em',
            margin: 0,
            textTransform: 'uppercase',
          }}
        >
          {p.name || 'Your Name'}
        </h1>

        {hasContact && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '6px 14px',
              marginTop: '5px',
            }}
          >
            {p.email && (
              <span style={labelStyle}>✉ {p.email}</span>
            )}
            {p.phone && (
              <span style={labelStyle}>📞 {p.phone}</span>
            )}
            {p.location && (
              <span style={labelStyle}>📍 {p.location}</span>
            )}
            {p.linkedinUrl && (
              <span style={labelStyle}>
                in{' '}
                {p.linkedinUrl.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, '')}
              </span>
            )}
            {p.githubUrl && (
              <span style={labelStyle}>
                ⌥{' '}
                {p.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '')}
              </span>
            )}
            {p.portfolioUrl && (
              <span style={labelStyle}>🌐 {p.portfolioUrl.replace(/^https?:\/\//, '')}</span>
            )}
          </div>
        )}
      </div>

      {/* ── OBJECTIVE ──────────────────────────────────────────────────── */}
      {data.objective && stripHtml(data.objective) && (
        <div>
          <div style={sectionHeading}>Career Objective</div>
          <p style={{ ...labelStyle, textAlign: 'justify', margin: 0 }}>
            {stripHtml(data.objective)}
          </p>
        </div>
      )}

      {/* ── EDUCATION ──────────────────────────────────────────────────── */}
      {data.education.length > 0 && (
        <div>
          <div style={sectionHeading}>Education</div>
          {data.education.map((edu, i) => (
            <div key={i} style={{ marginBottom: '7px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={boldLabel}>{edu.degree || 'Degree'}{edu.field ? ` — ${edu.field}` : ''}</span>
                <span style={{ ...labelStyle, color: '#6b7280', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                  {edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={labelStyle}>{edu.institution}{edu.university ? `, ${edu.university}` : ''}</span>
                {edu.gpa && <span style={{ ...labelStyle, color: '#6b7280' }}>CGPA / %: {edu.gpa}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── SKILLS ─────────────────────────────────────────────────────── */}
      {(data.skills.technical.length > 0 ||
        data.skills.soft.length > 0 ||
        data.skills.tools.length > 0 ||
        data.skills.languages.length > 0) && (
        <div>
          <div style={sectionHeading}>Skills</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px' }}>
            {data.skills.technical.length > 0 && (
              <div>
                <span style={boldLabel}>Technical: </span>
                <span style={labelStyle}>{data.skills.technical.join(', ')}</span>
              </div>
            )}
            {data.skills.tools.length > 0 && (
              <div>
                <span style={boldLabel}>Tools: </span>
                <span style={labelStyle}>{data.skills.tools.join(', ')}</span>
              </div>
            )}
            {data.skills.soft.length > 0 && (
              <div>
                <span style={boldLabel}>Soft Skills: </span>
                <span style={labelStyle}>{data.skills.soft.join(', ')}</span>
              </div>
            )}
            {data.skills.languages.length > 0 && (
              <div>
                <span style={boldLabel}>Languages: </span>
                <span style={labelStyle}>{data.skills.languages.join(', ')}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── PROJECTS ───────────────────────────────────────────────────── */}
      {data.projects.length > 0 && (
        <div>
          <div style={sectionHeading}>Projects</div>
          {data.projects.map((proj, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={boldLabel}>{proj.title || 'Project Title'}</span>
                <span style={{ display: 'flex', gap: '10px' }}>
                  {proj.githubUrl && (
                    <span style={{ ...labelStyle, color: '#1d4ed8' }}>
                      GitHub: {proj.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '')}
                    </span>
                  )}
                  {proj.url && (
                    <span style={{ ...labelStyle, color: '#1d4ed8' }}>
                      Live: {proj.url.replace(/^https?:\/\//, '')}
                    </span>
                  )}
                </span>
              </div>
              {proj.technologies.length > 0 && (
                <div style={{ marginTop: '1px' }}>
                  <span style={boldLabel}>Tech: </span>
                  <span style={labelStyle}>{proj.technologies.join(', ')}</span>
                </div>
              )}
              {proj.description && (
                <p style={{ ...labelStyle, margin: '2px 0 0', textAlign: 'justify' }}>
                  {proj.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── EXPERIENCE ─────────────────────────────────────────────────── */}
      {data.experience.length > 0 && (
        <div>
          <div style={sectionHeading}>Work Experience</div>
          {data.experience.map((exp, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={boldLabel}>{exp.position || 'Role'}</span>
                <span style={{ ...labelStyle, color: '#6b7280', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                  {exp.startDate}{exp.endDate ? ` – ${exp.endDate}` : exp.current ? ' – Present' : ''}
                </span>
              </div>
              <span style={labelStyle}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</span>
              {exp.description && (
                <p style={{ ...labelStyle, margin: '2px 0 0', textAlign: 'justify' }}>
                  {exp.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── INTERNSHIPS ────────────────────────────────────────────────── */}
      {data.internships.length > 0 && (
        <div>
          <div style={sectionHeading}>Internships</div>
          {data.internships.map((intern, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={boldLabel}>{intern.position || 'Role'}</span>
                <span style={{ ...labelStyle, color: '#6b7280', whiteSpace: 'nowrap', marginLeft: '8px' }}>
                  {intern.startDate}{intern.endDate ? ` – ${intern.endDate}` : intern.current ? ' – Present' : ''}
                </span>
              </div>
              <span style={labelStyle}>{intern.company}{intern.location ? `, ${intern.location}` : ''}</span>
              {intern.description && (
                <p style={{ ...labelStyle, margin: '2px 0 0', textAlign: 'justify' }}>
                  {intern.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── CERTIFICATIONS ─────────────────────────────────────────────── */}
      {data.certifications.length > 0 && (
        <div>
          <div style={sectionHeading}>Certifications</div>
          {data.certifications.map((cert, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div>
                <span style={boldLabel}>{cert.name}</span>
                {cert.issuer && <span style={labelStyle}> — {cert.issuer}</span>}
              </div>
              {cert.date && <span style={{ ...labelStyle, color: '#6b7280' }}>{cert.date}</span>}
            </div>
          ))}
        </div>
      )}

      {/* ── ACHIEVEMENTS ───────────────────────────────────────────────── */}
      {data.achievements.length > 0 && (
        <div>
          <div style={sectionHeading}>Achievements</div>
          {data.achievements.map((ach, i) => (
            <div key={i} style={{ marginBottom: '4px' }}>
              <span style={boldLabel}>{ach.title}</span>
              {ach.description && <span style={labelStyle}> — {ach.description}</span>}
            </div>
          ))}
        </div>
      )}

      {/* ── LANGUAGES ──────────────────────────────────────────────────── */}
      {data.skills.languages.length === 0 && data.languages.length > 0 && (
        <div>
          <div style={sectionHeading}>Languages</div>
          <p style={{ ...labelStyle, margin: 0 }}>{data.languages.join(' • ')}</p>
        </div>
      )}
    </div>
  );
};

export default ResumePreview;
