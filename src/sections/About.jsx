import React from 'react';

export function About({ about }) {
  if (!about) return null;

  const {
    title = 'About',
    subtitle = 'Clinical Engineering Practice & Graduate Biomedical Research',
    leadParagraph,
    highlights = [],
    dualTrack = [],
  } = about;

  const handleScrollToDocuments = (e) => {
    e.preventDefault();
    const target = document.getElementById('documents');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      if (window.history.pushState) {
        window.history.pushState(null, '', '#documents');
      }
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };

  return (
    <section id="about" className="section-wrapper" aria-labelledby="about-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-status-badge">Background &amp; Profile</span>
          <h2 id="about-title" className="section-title">{title}</h2>
          {subtitle && (
            <p style={{ color: 'var(--color-accent-light)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', margin: 0 }}>
              {subtitle}
            </p>
          )}
        </header>

        {/* Executive Summary */}
        {leadParagraph && (
          <div className="content-reading-width">
            <p className="about-narrative-lead">
              {leadParagraph}
            </p>
          </div>
        )}

        {/* Verified Highlights Strip */}
        {highlights.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 'var(--space-3)',
              marginTop: 'var(--space-6)',
              marginBottom: 'var(--space-8)',
            }}
            aria-label="Key verified milestones"
          >
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="card-base"
                style={{
                  padding: 'var(--space-4) var(--space-5)',
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-accent-light)', lineHeight: 1.2 }}>
                  {item.value}
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Clinical Grounding Card */}
        <div
          className="about-clinical-spotlight card p-6 mb-8"
          style={{
            background: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div className="about-clinical-grid">
            <div className="about-clinical-img-col">
              <img
                src="./assets/images/marye-agegn-clinical.jpg"
                alt="Marye Agegn during hospital clinical engineering and healthcare technology management practice in Ethiopia"
                className="about-clinical-img"
                loading="lazy"
              />
            </div>
            <div className="about-clinical-text-col">
              <span className="section-status-badge">Field Perspective</span>
              <h3 className="text-xl font-bold mt-2" style={{ color: 'var(--color-text)' }}>
                Grounded in Hospital Clinical Operations
              </h3>
              <p className="text-muted text-sm mt-2" style={{ lineHeight: '1.7' }}>
                Direct experience with diagnostic systems, critical-care equipment maintenance, procurement evaluation, and staff safety training across public and private healthcare facilities in Ethiopia shapes every engineering and research decision I make—prioritizing reliability, maintainability, and clear clinical value.
              </p>
              <div style={{ marginTop: 'var(--space-5)' }}>
                <a
                  href="#documents"
                  onClick={handleScrollToDocuments}
                  className="btn btn-secondary"
                  style={{ fontSize: 'var(--font-size-sm)' }}
                >
                  View Official CV &amp; Documents →
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Dual-Track Focus: Industry & Academic */}
        {dualTrack.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 'var(--space-6)',
            }}
            aria-label="Combined industry and academic focus"
          >
            {dualTrack.map((track) => (
              <article
                key={track.id}
                className="card-base"
                style={{
                  padding: 'var(--space-6)',
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <span className="badge-tag" style={{ color: 'var(--color-accent-light)', marginBottom: 'var(--space-3)', display: 'inline-block' }}>
                  {track.badge}
                </span>
                <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-text-primary)', margin: '0 0 var(--space-3)' }}>
                  {track.title}
                </h3>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: '1.2rem',
                    color: 'var(--color-text-secondary)',
                    fontSize: 'var(--font-size-sm)',
                    lineHeight: '1.7',
                    listStyleType: 'disc',
                  }}
                >
                  {track.points.map((pt, i) => (
                    <li key={i} style={{ marginBottom: 'var(--space-2)' }}>
                      {pt}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default About;
