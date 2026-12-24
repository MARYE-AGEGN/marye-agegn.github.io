import React from 'react';

export function Home({ home, personal, onOpenContact }) {
  const heroData = home?.hero || {
    name: personal?.name || 'Marye Agegn',
    headline: personal?.headline || 'Biomedical Engineer & Graduate Researcher',
    statusBadge: `${personal?.currentRole || 'Graduate Researcher'} • ${personal?.currentInstitution || 'Anna University'}`,
    positioning: personal?.summary || '',
    actions: [
      { label: 'Industry & Experience →', href: '#experience', isPrimary: true },
      { label: 'Academic Research', href: '#research', isPrimary: false },
      { label: 'Get in Touch', href: '#contact', isPrimary: false },
    ],
  };

  const pillars = home?.pillars || [];

  const handleSmoothScroll = (e, href) => {
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
        if (window.history.pushState) {
          window.history.pushState(null, '', href);
        }
        targetElement.setAttribute('tabindex', '-1');
        targetElement.focus({ preventScroll: true });
      }
    }
  };

  return (
    <section id="home" className="section-wrapper hero-wrapper" aria-labelledby="hero-title">
      <div className="container">
        {/* Hero / Dual Academic & Industry Positioning */}
        <header className="hero-header">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-status-pill">
                <span className="hero-status-dot" aria-hidden="true" />
                <span>{heroData.statusBadge}</span>
              </div>

              <h1 id="hero-title" className="hero-name">
                {heroData.name}
              </h1>

              <p className="hero-headline">
                {heroData.headline}
              </p>

              <p className="hero-positioning">
                {heroData.positioning}
              </p>

              <div className="hero-actions" role="group" aria-label="Primary actions">
                {heroData.actions.map((action, idx) => {
                  const isContactAction = action.href === '#contact';
                  return (
                    <a
                      key={idx}
                      href={action.href}
                      onClick={(e) => {
                        if (isContactAction && typeof onOpenContact === 'function') {
                          e.preventDefault();
                          onOpenContact();
                        } else {
                          handleSmoothScroll(e, action.href);
                        }
                      }}
                      className={`btn ${action.isPrimary ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      {action.label}
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="hero-portrait-col">
              <div className="hero-portrait-frame">
                <img
                  src="./assets/images/marye-agegn-profile.jpg"
                  alt="Marye Agegn — Biomedical Engineer & M.E. Graduate Researcher"
                  className="hero-portrait-img"
                  loading="eager"
                />
                <div className="hero-portrait-badge">
                  <span className="hero-badge-icon" aria-hidden="true">🎓</span>
                  <div>
                    <div className="hero-badge-title">Marye Agegn</div>
                    <div className="hero-badge-sub">M.E. Biomedical Engineering • Anna University</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Three Core Domains */}
        {pillars.length > 0 && (
          <div className="pillars-section" aria-labelledby="pillars-title">
            <div className="section-header" style={{ marginBottom: 'var(--space-6)' }}>
              <span className="section-status-badge">Core Domains</span>
              <h2 id="pillars-title" style={{ fontSize: 'var(--font-size-xl)' }}>
                Industry Practice &amp; Research Focus
              </h2>
            </div>

            <div className="pillars-grid">
              {pillars.map((pillar) => (
                <article key={pillar.number} className="pillar-card">
                  <span className="pillar-number">{pillar.number}</span>
                  <h3 className="pillar-title">{pillar.title}</h3>
                  <div className="pillar-tagline">{pillar.tagline}</div>
                  <p className="pillar-desc">{pillar.description}</p>
                  <a
                    href={pillar.link.href}
                    onClick={(e) => handleSmoothScroll(e, pillar.link.href)}
                    className="pillar-link"
                  >
                    {pillar.link.label}
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Home;
