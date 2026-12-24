import React, { useState, useEffect } from 'react';
import { getReviews, submitReview } from '../data/contentStore';

const RATING_LABELS = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const RELATIONSHIP_OPTIONS = [
  'Clinical & Industry Colleague',
  'Hospital / Industry Partner',
  'Academic / Research Peer',
  'Client / Consultee',
  'Website Visitor',
];

const FILTER_TABS = [
  { id: 'All', label: 'All Reviews' },
  { id: 'Clinical & Industry', label: 'Clinical & Industry' },
  { id: 'Academic & Research', label: 'Academic & Research' },
  { id: 'Clients & Partners', label: 'Clients & Partners' },
];

export function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');

  // Form state
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerRole, setReviewerRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [relationship, setRelationship] = useState('Clinical & Industry Colleague');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const loadReviews = async () => {
    setLoading(true);
    const data = await getReviews({ includeHidden: false });
    setReviews(data);
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const filteredReviews = reviews.filter((rev) => {
    if (activeFilter === 'All') return true;
    const rel = String(rev.relationship || '').toLowerCase();
    if (activeFilter === 'Clinical & Industry') {
      return rel.includes('clinical') || rel.includes('industry') || rel.includes('hospital') || rel.includes('colleague');
    }
    if (activeFilter === 'Academic & Research') {
      return rel.includes('academic') || rel.includes('research') || rel.includes('peer');
    }
    if (activeFilter === 'Clients & Partners') {
      return rel.includes('client') || rel.includes('partner') || rel.includes('consultee');
    }
    return true;
  });

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    if (!reviewerName.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Please enter your name.' });
      return;
    }
    if (!comment.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Please write a short review or acknowledgement.' });
      return;
    }

    setSubmitting(true);
    const res = await submitReview({
      reviewer_name: reviewerName.trim(),
      reviewer_role: reviewerRole.trim(),
      organization: organization.trim(),
      relationship,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      review_type: 'review',
    });
    setSubmitting(false);

    if (res.success && res.review) {
      setReviews((prev) => [res.review, ...prev.filter((r) => r.id !== res.review.id)]);
      setReviewerName('');
      setReviewerRole('');
      setOrganization('');
      setTitle('');
      setComment('');
      setRating(5);
      setActiveFilter('All');
      setFeedbackMsg({
        type: 'success',
        text: 'Thank you! Your review and rating have been recorded and displayed below.',
      });
    } else {
      setFeedbackMsg({ type: 'error', text: res.error || 'Could not submit review. Please try again.' });
    }
  };

  const renderStars = (score) => {
    const rounded = Math.max(0, Math.min(5, Math.round(Number(score) || 0)));
    return (
      <span className="review-stars-display" aria-label={`${rounded} out of 5 stars`}>
        {'★'.repeat(rounded)}
        <span className="review-stars-empty">{'★'.repeat(5 - rounded)}</span>
      </span>
    );
  };

  const displayRating = hoverRating || rating;

  return (
    <section id="reviews" className="section-wrapper" aria-labelledby="reviews-title">
      <div className="container">
        {/* Section Header */}
        <header className="section-header">
          <span className="section-status-badge">Acknowledgements &amp; Endorsements</span>
          <h2 id="reviews-title" className="section-title">
            Acknowledgements &amp; Reviews
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-base)', maxWidth: '780px', margin: 0 }}>
            Endorsements, peer feedback, and ratings from clinical colleagues, hospital partners, academic peers, and collaborators.
          </p>
        </header>

        {/* Summary & Dynamic Colored Filter Tabs */}
        <div className="reviews-summary-bar">
          <div className="reviews-avg-badge">
            {avgRating ? (
              <>
                <span className="reviews-avg-score">{avgRating} / 5.0</span>
                {renderStars(avgRating)}
                <span style={{ fontSize: 'var(--font-size-xs)', color: '#475569', fontWeight: 600 }}>
                  ({reviews.length} {reviews.length === 1 ? 'entry' : 'entries'})
                </span>
              </>
            ) : (
              <span style={{ fontSize: 'var(--font-size-sm)', color: '#0369a1', fontWeight: 700 }}>
                Be the first to share a review or acknowledgement
              </span>
            )}
          </div>

          <div className="category-pill-group" role="tablist" aria-label="Filter reviews by relationship">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`category-pill ${activeFilter === tab.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(tab.id)}
                role="tab"
                aria-selected={activeFilter === tab.id}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Layout: Review Wall + Submission Form */}
        <div className="reviews-layout-grid">
          {/* Left: Review Cards */}
          <div className="reviews-list-col">
            {loading ? (
              <div className="card p-6 text-center">
                <p className="text-muted" style={{ margin: 0 }}>Loading reviews...</p>
              </div>
            ) : filteredReviews.length === 0 ? (
              <div
                className="card text-center"
                style={{
                  padding: 'var(--space-8)',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }} aria-hidden="true">⭐</div>
                <h3 style={{ fontSize: 'var(--font-size-md)', color: '#0f172a', margin: '0 0 6px' }}>
                  {activeFilter === 'All' ? 'Share Your Experience' : `No ${activeFilter} reviews yet`}
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: '#475569', margin: 0, lineHeight: 1.6 }}>
                  {activeFilter === 'All'
                    ? 'Worked with Marye on a hospital equipment project, consultation, or research initiative? Use the form to leave an endorsement or acknowledgement.'
                    : 'Try switching to "All Reviews" or submit a new review using the form.'}
                </p>
              </div>
            ) : (
              filteredReviews.map((rev) => (
                <article key={rev.id} className="review-card">
                  <div className="review-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {renderStars(rev.rating)}
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                        {rev.rating}.0 / 5
                      </span>
                    </div>
                    <span className="review-type-badge">
                      {rev.review_type === 'quick_feedback' ? 'Quick Feedback' : (rev.relationship || 'Review')}
                    </span>
                  </div>

                  {rev.title && (
                    <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>
                      {rev.title}
                    </h3>
                  )}

                  <p style={{ fontSize: 'var(--font-size-sm)', color: '#334155', lineHeight: 1.65, margin: '0 0 12px' }}>
                    {rev.comment}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', fontSize: '0.78rem' }}>
                    <div>
                      <strong style={{ color: '#0f172a' }}>{rev.reviewer_name}</strong>
                      {(rev.reviewer_role || rev.organization) && (
                        <span style={{ color: '#475569' }}>
                          {' • '}
                          {[rev.reviewer_role, rev.organization].filter(Boolean).join(', ')}
                        </span>
                      )}
                    </div>
                    {rev.created_at && (
                      <span style={{ color: '#0369a1', fontWeight: 600, fontFamily: 'var(--font-family-mono)', fontSize: '0.72rem' }}>
                        {new Date(rev.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Right: Acknowledgement & Review Form */}
          <div className="review-form-card">
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>
              Leave a Review or Acknowledgement
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: '#475569', margin: '0 0 18px', lineHeight: 1.5 }}>
              Share feedback on clinical engineering work, consulting, research collaboration, or this portfolio.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Star Rating Picker */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                  Rating <span style={{ color: '#0369a1' }}>({displayRating}/5 — {RATING_LABELS[displayRating]})</span>
                </label>
                <div className="star-rating-row" role="radiogroup" aria-label="Select rating out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star-rating-btn ${star <= displayRating ? 'filled' : ''}`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      aria-checked={rating === star}
                      role="radio"
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review-name" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  Your Name *
                </label>
                <input
                  id="review-name"
                  type="text"
                  className="review-form-input"
                  placeholder="e.g., Dr. Abebe Kebede"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label htmlFor="review-role" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                    Role / Title
                  </label>
                  <input
                    id="review-role"
                    type="text"
                    className="review-form-input"
                    placeholder="e.g., Clinical Director"
                    value={reviewerRole}
                    onChange={(e) => setReviewerRole(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="review-org" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                    Organization
                  </label>
                  <input
                    id="review-org"
                    type="text"
                    className="review-form-input"
                    placeholder="Hospital / University"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="review-rel" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  Relationship
                </label>
                <select
                  id="review-rel"
                  className="review-form-select"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                >
                  {RELATIONSHIP_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="review-title" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  Short Headline
                </label>
                <input
                  id="review-title"
                  type="text"
                  className="review-form-input"
                  placeholder="e.g., Reliable clinical engineering leadership"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="review-comment" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                  Review / Acknowledgement *
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  className="review-form-textarea"
                  placeholder="Share your feedback, acknowledgement, or experience working with Marye..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </div>

              {feedbackMsg && (
                <div
                  role="status"
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    background: feedbackMsg.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    color: feedbackMsg.type === 'success' ? '#166534' : '#991b1b',
                    border: `1px solid ${feedbackMsg.type === 'success' ? '#86efac' : '#fca5a5'}`,
                  }}
                >
                  {feedbackMsg.type === 'success' ? '✓ ' : '⚠ '}
                  {feedbackMsg.text}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ width: '100%', fontWeight: 700 }}
              >
                {submitting ? 'Submitting...' : 'Submit Review & Rating →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Reviews;
