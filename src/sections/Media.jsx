import React, { useState, useEffect } from 'react';
import { getMediaItems } from '../data/contentStore';

const LEGACY_MISSING_MEDIA = ['rtms-circuit-topology.mp4', 'clinical-engineering-seminar.mp3'];

export function Media() {
  const [mediaItems, setMediaItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('All');

  useEffect(() => {
    async function loadMedia() {
      setLoading(true);
      const items = await getMediaItems();
      const valid = (items || []).filter(
        (item) =>
          item?.file_url &&
          !LEGACY_MISSING_MEDIA.some((missing) => String(item.file_url).includes(missing))
      );
      setMediaItems(valid);
      setLoading(false);
    }
    loadMedia();
  }, []);

  const types = ['All', 'video', 'audio'];

  const filteredMedia = mediaItems.filter((item) => {
    if (selectedType === 'All') return true;
    return item.media_type === selectedType;
  });

  return (
    <section id="media" className="section media-section" aria-labelledby="media-heading">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <span className="section-badge">Presentations &amp; Recordings</span>
          <h2 id="media-heading" className="section-title">
            Media &amp; Technical Talks
          </h2>
          <p className="section-subtitle">
            Recorded presentations, demonstrations, and talks on medical technology and biomedical research.
          </p>
        </div>

        {loading ? (
          <div className="loading-state text-center py-8">
            <div className="spinner"></div>
            <p>Loading media...</p>
          </div>
        ) : mediaItems.length === 0 ? (
          <div
            className="card text-center"
            style={{
              padding: 'var(--space-8)',
              background: '#ffffff',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '720px',
              margin: '0 auto',
            }}
          >
            <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-2)' }}>
              Recordings Coming Soon
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.65, margin: '0 auto', maxWidth: '520px' }}>
              Verified video presentations and audio discussions will appear here as they are published.
            </p>
          </div>
        ) : (
          <>
            {/* Media Type Filter */}
            <div className="media-filter-bar text-center mb-8">
              <div className="category-pill-group" role="tablist">
                {types.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`category-pill ${selectedType === type ? 'active' : ''}`}
                    onClick={() => setSelectedType(type)}
                    role="tab"
                    aria-selected={selectedType === type}
                  >
                    {type === 'All' ? 'All Media' : type.charAt(0).toUpperCase() + type.slice(1) + 's'}
                  </button>
                ))}
              </div>
            </div>

            {/* Media Grid */}
            <div className="media-grid">
              {filteredMedia.map((item) => (
                <div key={item.id} className="media-card card">
                  <div className="media-player-container">
                    {item.media_type === 'video' ? (
                      <div className="video-embed-wrapper">
                        <video
                          controls
                          src={item.file_url}
                          poster={item.poster_url || undefined}
                          className="embed-video"
                          preload="metadata"
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    ) : item.media_type === 'audio' ? (
                      <div className="audio-embed-wrapper">
                        <audio
                          controls
                          src={item.file_url}
                          className="embed-audio"
                          preload="metadata"
                        >
                          Your browser does not support the audio tag.
                        </audio>
                      </div>
                    ) : null}
                  </div>

                  <div className="media-card-content p-4">
                    <div className="media-meta-row">
                      <span className="badge category-badge">{item.category || item.media_type.toUpperCase()}</span>
                      <span className="media-date">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                      </span>
                    </div>
                    <h3 className="media-card-title">{item.title}</h3>
                    <p className="media-card-desc">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Media;
