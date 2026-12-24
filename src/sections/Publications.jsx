import React from 'react';
import { siteData } from '../data/siteData';

export function Publications({ publications }) {
  const pubData = publications || siteData.publications || {};
  const items = pubData.items || [];
  const statusNote = pubData.statusNote || 'Peer-reviewed manuscripts from ongoing M.E. research are in preparation.';
  const editorialContext =
    pubData.editorialContext ||
    'Verified journal articles and conference papers will be added here upon submission and publication.';
  const plannedDirections = pubData.plannedDirections || [];
  const orcidUrl = pubData.orcidUrl || siteData.contact?.channels?.orcid?.url || 'https://orcid.org/0009-0000-3831-7618';
  const orcidId = pubData.orcidId || siteData.contact?.channels?.orcid?.value || '0009-0000-3831-7618';

  return (
    <section id="publications" className="section-wrapper" aria-labelledby="publications-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-status-badge">Scholarly Output</span>
          <h2 id="publications-title" className="section-title">Publications</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-base)', maxWidth: '820px', margin: 0 }}>
            Journal articles, conference papers, and academic manuscripts from biomedical engineering research.
          </p>
        </header>

        {items.length === 0 ? (
          <div className="publications-empty-card" role="region" aria-label="Publications Status">
            <div className="publications-header-row">
              <span className="status-pill status-pill-progress">
                Manuscripts in Preparation
              </span>
              <a
                href={orcidUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: 'var(--font-size-xs)' }}
              >
                ORCID: {orcidId} ↗
              </a>
            </div>

            <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-2)' }}>
              {statusNote}
            </h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: '1.65', maxWidth: '780px', margin: 0 }}>
              {editorialContext}
            </p>

            {plannedDirections.length > 0 && (
              <div style={{ marginTop: 'var(--space-6)' }}>
                <span
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    fontFamily: 'var(--font-family-mono)',
                    color: 'var(--color-accent-light)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontWeight: 'var(--font-weight-bold)',
                  }}
                >
                  Active Manuscript &amp; Research Areas
                </span>

                <div className="publications-directions-grid">
                  {plannedDirections.map((dir, idx) => (
                    <div key={idx} className="publications-direction-item">
                      <div className="publications-direction-topic">{dir.topic}</div>
                      <div className="publications-direction-inst">{dir.institution}</div>
                      <div className="publications-direction-status">{dir.status}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            {items.map((pub) => (
              <article key={pub.id} className="card-base" aria-labelledby={`pub-title-${pub.id}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                  <span className="badge-tag" style={{ color: 'var(--color-accent-light)' }}>
                    {pub.publicationType || 'Journal Article'}
                  </span>
                  <span style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-muted)' }}>
                    {pub.year}
                  </span>
                </div>
                <h3 id={`pub-title-${pub.id}`} style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-2)' }}>
                  {pub.title}
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>
                  {pub.authors?.join(', ')} &bull; <em>{pub.venue}</em>
                </p>
                {pub.abstract && (
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', lineHeight: '1.5', marginBottom: 'var(--space-3)' }}>
                    {pub.abstract}
                  </p>
                )}
                {pub.doi && (
                  <a
                    href={pub.url || `https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-accent-light)' }}
                  >
                    DOI: {pub.doi} &rarr;
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Publications;
