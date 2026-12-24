/**
 * Flexible Professional Content & Event Registry
 *
 * Implements architectural requirements:
 * - Broad professional ecosystem (Healthcare Technology Management, Equipment Lifecycle,
 *   Digital Health, Biomedical Engineering, Product Development, Regulations, Commercialization,
 *   Research, Academic & Professional Consultancy, Professional Development, Networking).
 * - Multi-category, metadata-driven content classification (Webinars, Lectures, Tutorials,
 *   Workshops, Seminars, Masterclasses, Panel Discussions, Networking Sessions, Round Tables).
 * - Complete Medical Equipment Lifecycle support from Need Identification to Decommissioning.
 * - External video/streaming integration (YouTube, Vimeo, Custom Embed).
 * - Downloadable slides, transcripts, captions, resources, and networking pathways.
 * - Strict public vs private access segregation.
 */

export const WEBINAR_STATUSES = {
  DRAFT: 'DRAFT',
  UPCOMING: 'UPCOMING',
  LIVE: 'LIVE',
  RECORDED: 'RECORDED',
  ARCHIVED: 'ARCHIVED',
};

export const WEBINAR_LIFECYCLE = WEBINAR_STATUSES;

export const CONTENT_VISIBILITY = {
  PUBLIC: 'public',
  PRIVATE: 'private',
};

export const VIDEO_PROVIDERS = {
  YOUTUBE: 'youtube',
  VIMEO: 'vimeo',
  EMBED: 'embed',
  CUSTOM: 'custom',
};

// Flexible Content Types
export const CONTENT_TYPES = {
  WEBINAR: 'Webinar',
  LECTURE: 'Lecture',
  TUTORIAL: 'Tutorial',
  WORKSHOP: 'Workshop',
  SEMINAR: 'Seminar',
  MASTERCLASS: 'Masterclass',
  PANEL_DISCUSSION: 'Panel Discussion',
  GUEST_TALK: 'Guest Talk',
  PROFESSIONAL_TALK: 'Professional Talk',
  INDUSTRY_TALK: 'Industry Talk',
  NETWORKING_SESSION: 'Networking Session',
  ROUND_TABLE: 'Round Table',
  TECH_DEMO: 'Technology Demonstration',
  PRODUCT_DEMO: 'Product Demonstration',
  CASE_STUDY: 'Case Study',
  INTERVIEW: 'Interview',
  COURSE_SESSION: 'Course Session',
  RECORDED_VIDEO: 'Recorded Video',
  EDUCATIONAL_VIDEO: 'Educational Video',
};

// Top-Level Professional Categories
export const PROFESSIONAL_CATEGORIES = {
  HEALTHCARE_TECH_MGMT: 'Healthcare Technology Management',
  EQUIPMENT_LIFECYCLE: 'Medical Equipment Lifecycle',
  BIOMEDICAL_ENGINEERING: 'Biomedical Engineering',
  MEDICAL_DEVICES_PRODUCT_DEV: 'Medical Devices & Product Development',
  HEALTHCARE_DIGITALIZATION: 'Healthcare Digitalization',
  DIGITAL_HEALTH: 'Digital Health',
  RESEARCH_COLLABORATION: 'Research & Collaboration',
  ACADEMIC_PROFESSIONAL_CONSULTANCY: 'Academic & Professional Consultancy',
  PROFESSIONAL_DEVELOPMENT: 'Professional Development',
  STANDARDS_REGULATIONS_QUALITY: 'Standards, Regulations & Quality',
  HEALTHCARE_BUSINESS_COMMERCIALIZATION: 'Healthcare Business & Commercialization',
  SYSTEMS_ENGINEERING_FUNCTIONALITY: 'Systems Engineering & Functionality',
  CLINICAL_TECH_HOSPITAL_SYSTEMS: 'Clinical Technology & Hospital Systems',
  AI_DATA: 'Artificial Intelligence & Data',
  BIOSIGNALS_DATA: 'Biosignals & Biomedical Data',
  EDUCATION_TUTORIALS: 'Education & Tutorials',
  INDUSTRY_INNOVATION: 'Industry & Innovation',
  NETWORKING_COMMUNITY: 'Networking & Community',
};

// Medical Equipment Management Complete Lifecycle Stages
export const EQUIPMENT_LIFECYCLE_STAGES = [
  'Need Identification',
  'Technology Assessment',
  'Specification',
  'Procurement',
  'Evaluation & Selection',
  'Installation',
  'Commissioning & Acceptance Testing',
  'Staff & Clinical Training',
  'Operation & Quality Assurance',
  'Preventive Maintenance',
  'Corrective Maintenance',
  'Calibration & Performance Verification',
  'Asset Management & CMMS',
  'Replacement Planning',
  'Decommissioning & Safe Disposal',
];

// Target Audiences
export const TARGET_AUDIENCES = [
  'General Public',
  'Students',
  'Biomedical Engineers',
  'Healthcare Professionals',
  'Clinical Engineers',
  'Healthcare Technology Managers',
  'Researchers',
  'Academics',
  'Industry Professionals',
  'Entrepreneurs',
  'Product Developers',
  'Organizations',
  'Hospital Administrators',
];

// Difficulty Levels
export const DIFFICULTY_LEVELS = {
  INTRODUCTORY: 'Introductory',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  EXECUTIVE: 'Executive / Strategic',
};

// Seed datasets kept empty so no fake/placeholder events, Rickroll embeds, or missing PDFs appear publicly.
// Real webinars and recorded talks are created and published via the Admin Dashboard / Supabase.
export const SEED_WEBINARS = [];

export const SEED_VIDEOS = [];

const LOCAL_STORAGE_WEBINARS_KEY = 'marye_custom_webinars';

function isPlaceholderWebinar(item) {
  if (!item) return true;
  const urls = [item.recordingUrl, item.videoUrl, item.liveEventUrl, item.registrationUrl, item.slidesUrl]
    .filter(Boolean)
    .map((u) => String(u));
  return urls.some(
    (u) =>
      u.includes('dQw4w9WgXcQ') ||
      u.includes('SAMPLE_CHANNEL') ||
      u.includes('/sample-') ||
      u.includes('IEC_60601_Checklist.pdf') ||
      u.includes('Hospital_Telemetry_Case_Study.pdf') ||
      u.includes('IMU_Kinematics_Guide.pdf') ||
      u.includes('Biosignal_Processing_Webinar_Slides.pdf')
  );
}


function normalizeWebinarTimestamps(item) {
  if (!item) return item;
  const now = new Date().toISOString();
  const isAnnounced = item.status === WEBINAR_STATUSES.UPCOMING || item.isPublished;
  const isRecordedOrUploaded =
    item.status === WEBINAR_STATUSES.RECORDED ||
    Boolean(item.recordingUrl && String(item.recordingUrl).trim()) ||
    Boolean(item.videoUrl && String(item.videoUrl).trim());

  const createdAt = item.createdAt || item.created_at || (item.date ? `${item.date}T09:00:00.000Z` : now);
  return {
    ...item,
    createdAt,
    announcedAt: item.announcedAt || (isAnnounced ? createdAt : null),
    recordedAt: item.recordedAt || (isRecordedOrUploaded ? (item.date ? `${item.date}T13:00:00.000Z` : createdAt) : null),
    uploadedAt: item.uploadedAt || (isRecordedOrUploaded ? (item.date ? `${item.date}T15:00:00.000Z` : createdAt) : null),
    updatedAt: item.updatedAt || item.updated_at || createdAt,
  };
}

function getStoredWebinars() {
  if (typeof window === 'undefined') return SEED_WEBINARS.map(normalizeWebinarTimestamps);
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_WEBINARS_KEY);
    if (!raw) return SEED_WEBINARS.map(normalizeWebinarTimestamps);
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed.filter((item) => !isPlaceholderWebinar(item)) : [];
    return list.map(normalizeWebinarTimestamps);
  } catch {
    return SEED_WEBINARS.map(normalizeWebinarTimestamps);
  }
}

function saveStoredWebinars(items) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_WEBINARS_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Failed to save webinars to localStorage:', e);
  }
}

/**
 * Retrieves webinars/events with multi-parameter filtering and strict privacy controls
 */
export function getWebinars({
  status = null,
  category = null,
  contentType = null,
  audience = null,
  includeDrafts = false,
  includePrivate = false,
} = {}) {
  const all = getStoredWebinars();
  return all.filter((item) => {
    // Draft protection
    if (!includeDrafts && !item.isPublished) return false;
    // Private protection
    if (!includePrivate && item.visibility === CONTENT_VISIBILITY.PRIVATE) return false;
    // Status filter
    if (status && status !== 'ALL' && item.status !== status) return false;
    // Content type filter
    if (contentType && contentType !== 'ALL' && item.contentType !== contentType) return false;
    // Audience filter
    if (audience && audience !== 'ALL') {
      const auds = item.targetAudience || [];
      if (!auds.includes(audience)) return false;
    }
    // Category filter (checks primary category and categories array)
    if (category && category !== 'All' && category !== 'ALL') {
      const cats = item.categories || [item.category];
      const match = cats.some((c) => String(c).toLowerCase() === String(category).toLowerCase());
      if (!match) return false;
    }
    return true;
  });
}

/**
 * Retrieves a single webinar by slug or ID with privacy check
 */
export function getWebinarBySlug(slugOrId, { includeDrafts = false, includePrivate = false } = {}) {
  const all = getStoredWebinars();
  const match = all.find((w) => w.slug === slugOrId || w.id === slugOrId);
  if (!match) return null;
  if (!includeDrafts && !match.isPublished) return null;
  if (!includePrivate && match.visibility === CONTENT_VISIBILITY.PRIVATE) return null;
  return match;
}

/**
 * Searches public events and videos across broad taxonomy
 */
export function searchPublicWebinarsAndVideos(query = '') {
  const q = String(query).toLowerCase().trim();
  if (!q) return { webinars: [], videos: [] };

  const terms = q.split(/\s+/).filter((t) => t.length > 2);
  const publicWebinars = getWebinars({ includeDrafts: false, includePrivate: false });
  const publicVideos = SEED_VIDEOS.filter((v) => v.isPublished && v.visibility === CONTENT_VISIBILITY.PUBLIC);

  const matchedWebinars = publicWebinars.filter((w) => {
    const text = [
      w.title,
      w.subtitle,
      w.description,
      w.topic,
      w.category,
      (w.categories || []).join(' '),
      w.contentType,
      (w.tags || []).join(' '),
      (w.targetAudience || []).join(' '),
      (w.lifecycleStages || []).join(' '),
      (w.relatedTopics || []).join(' '),
      w.speaker,
      w.organization,
    ].join(' ').toLowerCase();

    return text.includes(q) || terms.some((term) => text.includes(term));
  });

  const matchedVideos = publicVideos.filter((v) => {
    const text = [
      v.title,
      v.description,
      v.category,
      (v.categories || []).join(' '),
      v.contentType,
    ].join(' ').toLowerCase();

    return text.includes(q) || terms.some((term) => text.includes(term));
  });

  return {
    webinars: matchedWebinars,
    videos: matchedVideos,
  };
}

/**
 * Saves or updates an event in the registry (admin action) with automated timestamp tracking
 */
export function saveWebinar(webinarData) {
  const current = getStoredWebinars();
  const now = new Date().toISOString();
  let updated;
  let savedItem;

  const isAnnounced = webinarData.status === WEBINAR_STATUSES.UPCOMING || webinarData.isPublished;
  const isRecordedOrUploaded =
    webinarData.status === WEBINAR_STATUSES.RECORDED ||
    Boolean(webinarData.recordingUrl && String(webinarData.recordingUrl).trim()) ||
    Boolean(webinarData.videoUrl && String(webinarData.videoUrl).trim());

  if (webinarData.id) {
    const existing = current.find((w) => w.id === webinarData.id) || {};
    const hasNewRecording =
      webinarData.recordingUrl &&
      String(webinarData.recordingUrl).trim() &&
      webinarData.recordingUrl !== existing.recordingUrl;

    const announcedAt = webinarData.announcedAt || existing.announcedAt || (isAnnounced ? now : null);
    const recordedAt = webinarData.recordedAt || existing.recordedAt || (isRecordedOrUploaded ? now : null);
    const uploadedAt = hasNewRecording
      ? now
      : (webinarData.uploadedAt || existing.uploadedAt || (isRecordedOrUploaded ? now : null));

    savedItem = {
      ...existing,
      ...webinarData,
      createdAt: existing.createdAt || webinarData.createdAt || now,
      announcedAt,
      recordedAt,
      uploadedAt,
      updatedAt: now,
    };

    updated = current.map((w) => (w.id === webinarData.id ? savedItem : w));
  } else {
    savedItem = {
      ...webinarData,
      id: `event-${Date.now()}`,
      slug: webinarData.slug || (webinarData.title || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      createdAt: now,
      announcedAt: isAnnounced ? now : null,
      recordedAt: isRecordedOrUploaded ? now : null,
      uploadedAt: isRecordedOrUploaded ? now : null,
      updatedAt: now,
    };
    updated = [savedItem, ...current];
  }
  saveStoredWebinars(updated);
  return { success: true, webinar: savedItem };
}

/**
 * Deletes an event by ID (admin action)
 */
export function deleteWebinar(id) {
  const current = getStoredWebinars();
  const updated = current.filter((w) => w.id !== id);
  saveStoredWebinars(updated);
  return { success: true };
}

export const WebinarRegistry = {
  getAll: () => getWebinars({ includeDrafts: true, includePrivate: true }),
  getPublicWebinars: (opts = {}) => getWebinars({ ...opts, includeDrafts: false, includePrivate: false }),
  getByStatus: (status) => getWebinars({ status, includeDrafts: true, includePrivate: true }),
  getByCategory: (category) => getWebinars({ category, includeDrafts: false, includePrivate: false }),
  getByContentType: (contentType) => getWebinars({ contentType, includeDrafts: false, includePrivate: false }),
  getById: (id, { allowPrivate = false } = {}) => getWebinarBySlug(id, { includeDrafts: allowPrivate, includePrivate: allowPrivate }),
  getPublicVideos: () => SEED_VIDEOS.filter((v) => v.isPublished && v.visibility === CONTENT_VISIBILITY.PUBLIC),
  saveWebinar: (data, { isAuthenticatedAdmin = false } = {}) => {
    if (!isAuthenticatedAdmin) throw new Error('Unauthorized: Admin authentication required to modify events.');
    saveWebinar(data);
    return data;
  },
  deleteWebinar: (id, { isAuthenticatedAdmin = false } = {}) => {
    if (!isAuthenticatedAdmin) throw new Error('Unauthorized: Admin authentication required to delete events.');
    deleteWebinar(id);
    return true;
  },
  searchPublic: (query) => searchPublicWebinarsAndVideos(query),
};

export default WebinarRegistry;
