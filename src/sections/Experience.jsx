import React from 'react';
import { siteData } from '../data/siteData';

export function Experience({ experience }) {
  const experienceList = experience || siteData.experience || [];

  if (experienceList.length === 0) return null;

  return (
    <section id="experience" className="section-wrapper" aria-labelledby="experience-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-status-badge">Industry &amp; Clinical Engineering</span>
          <h2 id="experience-title" className="section-title">Experience</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-base)', maxWidth: '820px', margin: 0 }}>
            Progressive appointments across hospital clinical engineering, zonal health technology oversight,
            and technical operations management.
          </p>
        </header>

        {/* Role Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {experienceList.map((entry) => (
            <article
              key={entry.id}
              id={`experience-${entry.id}`}
              className="experience-card"
              aria-labelledby={`exp-title-${entry.id}`}
            >
              <div className="experience-header-row">
                <div>
                  <h3 id={`exp-title-${entry.id}`} className="experience-title">
                    {entry.position}
                  </h3>
                  <div className="experience-org">
                    {entry.organization} <span>&bull; {entry.location}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-1)' }}>
                  <span
                    style={{
                      fontSize: 'var(--font-size-xs)',
                      fontFamily: 'var(--font-family-mono)',
                      fontWeight: 700,
                      color: '#0369a1',
                      backgroundColor: '#e0f2fe',
                      padding: '0.25rem 0.7rem',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid #bae6fd',
                    }}
                  >
                    {entry.period}
                  </span>
                  {entry.tier && (
                    <span className="badge-tag" style={{ color: 'var(--color-accent-light)', borderColor: 'var(--color-accent-border)' }}>
                      {entry.tier}
                    </span>
                  )}
                </div>
              </div>

              {entry.summary && (
                <p className="experience-summary">
                  {entry.summary}
                </p>
              )}

              {entry.responsibilities && entry.responsibilities.length > 0 && (
                <div className="experience-resp-grid" role="list" aria-label="Key Responsibility Domains">
                  {entry.responsibilities.map((resp, idx) => (
                    <div key={idx} className="experience-resp-card" role="listitem">
                      <span className="experience-resp-focus">
                        {typeof resp === 'object' ? resp.focus : `Responsibility 0${idx + 1}`}
                      </span>
                      <p className="experience-resp-detail">
                        {typeof resp === 'object' ? resp.detail : resp}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {entry.themes && entry.themes.length > 0 && (
                <div className="experience-themes-bar">
                  <span
                    style={{
                      fontSize: 'var(--font-size-xs)',
                      fontFamily: 'var(--font-family-mono)',
                      color: 'var(--color-text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    Key Areas:
                  </span>
                  {entry.themes.map((theme, tIdx) => (
                    <span key={tIdx} className="badge-tag">
                      {theme}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;
