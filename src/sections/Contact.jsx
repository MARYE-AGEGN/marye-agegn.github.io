import React, { useState } from 'react';
import { siteData } from '../data/siteData';
import { submitReview } from '../data/contentStore';

const inquiryCategories = [
  { id: 'Research Collaboration', label: 'Research Collaboration', icon: '🔬' },
  { id: 'Professional service', label: 'Biomedical Engineering Services', icon: '⚙️' },
  { id: 'Biomedical engineering consultation', label: 'Medical Technology Consultation', icon: '🩺' },
  { id: 'Product development', label: 'Medical Product Development', icon: '💡' },
  { id: 'Healthcare digitalization', label: 'Healthcare Digitalization', icon: '📊' },
  { id: 'BHN collaboration', label: 'BHN Collaboration', icon: '🌐' },
  { id: 'BHN membership', label: 'BHN Membership', icon: '✨' },
  { id: 'Professional development', label: 'Professional Development', icon: '🎓' },
  { id: 'General inquiry', label: 'General Inquiry', icon: '✉️' },
];

const QUICK_RATING_LABELS = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function Contact({ onOpenCollaboration }) {
  const contactData = siteData.contact || {};
  const {
    title = 'Contact & Inquiries',
    subtitle = 'Industry Consulting • Research Collaboration • BHN Network',
    channels = {},
  } = contactData;

  const [copiedKey, setCopiedKey] = useState(null);

  // Quick Feedback & Rating state
  const [qfRating, setQfRating] = useState(5);
  const [qfHover, setQfHover] = useState(0);
  const [qfName, setQfName] = useState('');
  const [qfComment, setQfComment] = useState('');
  const [qfSubmitting, setQfSubmitting] = useState(false);
  const [qfStatus, setQfStatus] = useState(null);

  const handleCopy = (key, text) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2200);
      });
    }
  };

  const handleCategorySelect = (categoryId) => {
    if (typeof onOpenCollaboration === 'function') {
      onOpenCollaboration(categoryId);
    }
  };

  const handleQuickFeedbackSubmit = async (e) => {
    e.preventDefault();
    setQfStatus(null);
    if (!qfComment.trim()) {
      setQfStatus({ type: 'error', text: 'Please add a short feedback comment.' });
      return;
    }

    setQfSubmitting(true);
    const res = await submitReview({
      reviewer_name: qfName.trim() || 'Anonymous Visitor',
      relationship: 'Website Visitor',
      rating: qfRating,
      title: 'Quick Rating & Feedback',
      comment: qfComment.trim(),
      review_type: 'quick_feedback',
    });
    setQfSubmitting(false);

    if (res.success) {
      setQfName('');
      setQfComment('');
      setQfRating(5);
      setQfStatus({
        type: 'success',
        text: 'Thank you for your feedback and rating! It has been recorded.',
      });
    } else {
      setQfStatus({ type: 'error', text: res.error || 'Could not save feedback. Please try again.' });
    }
  };

  const displayRating = qfHover || qfRating;

  return (
    <section id="contact" className="section-wrapper contact-section" aria-labelledby="contact-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-status-badge">Direct Communication Desk</span>
          <h2 id="contact-title" className="section-title">{title}</h2>
          {subtitle && (
            <p style={{ color: 'var(--color-accent-light)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', margin: 0 }}>
              {subtitle}
            </p>
          )}
        </header>

        {/* Lead Narrative */}
        <div style={{ maxWidth: '820px', marginBottom: 'var(--space-8)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-base)', lineHeight: '1.75', margin: 0 }}>
            Select an inquiry category to send a direct message, or leave quick feedback and a rating right alongside it.
          </p>
        </div>

        {/* 2-Column Split: Inquiry Desk + Quick Feedback & Rating */}
        <div className="contact-split-grid">
          {/* Left: Direct Inquiry & Collaboration Desk */}
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              background: '#ffffff',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>
                Select Inquiry Category to Send a Message
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: '#475569', margin: 0 }}>
                Click any category to open the direct messaging form with your context pre-selected:
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
                gap: 'var(--space-3)',
                marginBottom: 'var(--space-6)',
              }}
            >
              {inquiryCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="category-pill-btn"
                  onClick={() => handleCategorySelect(cat.id)}
                >
                  <span style={{ fontSize: '1.05rem' }}>{cat.icon}</span>
                  <span style={{ flex: 1 }}>{cat.label}</span>
                  <span className="category-pill-arrow" style={{ color: '#0284c7', fontSize: '0.85rem', fontWeight: 800 }}>→</span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', borderTop: '1px solid var(--color-border-subtle)', paddingTop: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', color: '#475569', fontWeight: 500 }}>
                Prefer to write a general message?
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => handleCategorySelect('General inquiry')}
                style={{ fontWeight: 700 }}
              >
                Open Direct Contact Form ✉️
              </button>
            </div>
          </div>

          {/* Right: Quick Feedback & Rating Card */}
          <div className="feedback-card">
            <span className="review-type-badge" style={{ display: 'inline-block', marginBottom: '8px' }}>
              Quick Rating
            </span>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>
              Short Feedback &amp; Rating
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: '#475569', margin: '0 0 14px', lineHeight: 1.5 }}>
              Rate your experience with the portfolio, Biomedical MARDA, or Marye&apos;s work.
            </p>

            <form onSubmit={handleQuickFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                  Your Rating <span style={{ color: '#0369a1' }}>({displayRating}/5 — {QUICK_RATING_LABELS[displayRating]})</span>
                </label>
                <div className="star-rating-row" role="radiogroup" aria-label="Quick rating out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star-rating-btn ${star <= displayRating ? 'filled' : ''}`}
                      onClick={() => setQfRating(star)}
                      onMouseEnter={() => setQfHover(star)}
                      onMouseLeave={() => setQfHover(0)}
                      aria-label={`Give ${star} out of 5 stars`}
                      aria-checked={qfRating === star}
                      role="radio"
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="qf-name" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  Name (Optional)
                </label>
                <input
                  id="qf-name"
                  type="text"
                  className="review-form-input"
                  placeholder="Your name or leave blank"
                  value={qfName}
                  onChange={(e) => setQfName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="qf-comment" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  Short Feedback *
                </label>
                <textarea
                  id="qf-comment"
                  rows={3}
                  className="review-form-textarea"
                  placeholder="Share quick feedback about the website, Biomedical MARDA, or my work..."
                  value={qfComment}
                  onChange={(e) => setQfComment(e.target.value)}
                  required
                />
              </div>

              {qfStatus && (
                <div
                  role="status"
                  style={{
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    background: qfStatus.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    color: qfStatus.type === 'success' ? '#166534' : '#991b1b',
                    border: `1px solid ${qfStatus.type === 'success' ? '#86efac' : '#fca5a5'}`,
                  }}
                >
                  {qfStatus.type === 'success' ? '✓ ' : '⚠ '}
                  {qfStatus.text}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={qfSubmitting}
                style={{ width: '100%', fontWeight: 700, padding: '0.6rem 1rem' }}
              >
                {qfSubmitting ? 'Sending...' : 'Send Quick Feedback ★'}
              </button>
            </form>
          </div>
        </div>

        {/* Direct Institutional & Verified Channels */}
        <div>
          <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#475569', marginBottom: 'var(--space-3)' }}>
            Direct Institutional &amp; Verified Channels
          </h3>
          <div className="contact-channels-grid" role="region" aria-label="Contact Channels">
            {Object.entries(channels).map(([key, item]) => {
              const isEmail = item.type === 'email';

              return (
                <article
                  key={key}
                  id={`contact-channel-${key}`}
                  className="contact-channel-card"
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-4) var(--space-5)',
                  }}
                  aria-labelledby={`contact-label-${key}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                    <span
                      style={{
                        background: '#e0f2fe',
                        color: '#0369a1',
                        border: '1px solid #bae6fd',
                        borderRadius: 'var(--radius-full)',
                        padding: '2px 8px',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                      }}
                    >
                      {item.type ? item.type.toUpperCase() : 'COMMUNICATION'}
                    </span>
                    {isEmail && (
                      <button
                        type="button"
                        className={`contact-copy-btn ${copiedKey === key ? 'copied' : ''}`}
                        onClick={() => handleCopy(key, item.value)}
                        aria-label={`Copy ${item.value} to clipboard`}
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: copiedKey === key ? '#166534' : '#0369a1',
                          background: copiedKey === key ? '#f0fdf4' : '#f0f9ff',
                          borderColor: copiedKey === key ? '#86efac' : '#7dd3fc',
                        }}
                      >
                        {copiedKey === key ? 'Copied ✓' : 'Copy Address'}
                      </button>
                    )}
                  </div>

                  <h4 id={`contact-label-${key}`} className="contact-channel-label" style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, margin: '0 0 2px', color: '#0f172a' }}>
                    {item.label}
                  </h4>
                  {item.institution && (
                    <div className="contact-channel-inst" style={{ fontSize: 'var(--font-size-xs)', color: '#475569', marginBottom: 'var(--space-2)' }}>
                      {item.institution}
                    </div>
                  )}

                  <div className="contact-channel-action">
                    {item.url ? (
                      <a
                        href={item.url}
                        target={isEmail ? '_self' : '_blank'}
                        rel={isEmail ? undefined : 'noopener noreferrer'}
                        className="contact-action-link"
                        style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, wordBreak: 'break-all' }}
                      >
                        <span>{item.value}</span>
                        <span aria-hidden="true">{isEmail ? '✉' : '↗'}</span>
                      </a>
                    ) : (
                      <span style={{ fontSize: 'var(--font-size-xs)', color: '#475569' }}>
                        {item.value}
                      </span>
                    )}
                  </div>

                  {item.note && (
                    <p className="contact-channel-note" style={{ fontSize: '0.72rem', color: '#64748b', margin: '4px 0 0' }}>
                      {item.note}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
