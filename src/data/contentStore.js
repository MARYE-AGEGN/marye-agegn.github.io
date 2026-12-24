import { supabase, isSupabaseConfigured } from './supabaseClient.js';
import { siteData } from './siteData.js';
import {
  getWebinars as getRegistryWebinars,
  getWebinarBySlug as getRegistryWebinarBySlug,
  saveWebinar as saveRegistryWebinar,
  deleteWebinar as deleteRegistryWebinar,
  searchPublicWebinarsAndVideos as searchRegistryWebinarsAndVideos,
  SEED_WEBINARS,
} from './webinarRegistry.js';

/**
 * Unified Content Store
 * Combines dynamic Supabase queries with instant static fallbacks to siteData.js
 * Ensures the website functions 100% reliably in both connected and offline/unconfigured environments.
 */

// Local custom overrides stored in browser memory if user creates drafts locally before DB setup
const LOCAL_STORAGE_POSTS_KEY = 'marye_custom_posts';
const LOCAL_STORAGE_RESEARCH_KEY = 'marye_custom_research';
const LOCAL_STORAGE_DOCS_KEY = 'marye_custom_documents';
const LOCAL_STORAGE_MEDIA_KEY = 'marye_custom_media';

function getLocalData(key, defaultData) {
  if (typeof window === 'undefined') return defaultData;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultData;
  } catch {
    return defaultData;
  }
}

function saveLocalData(key, data) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

// ------------------------------------------------------------------------------
// 1. POSTS / ARTICLES
// ------------------------------------------------------------------------------
function isEphemeralBlobUrl(url) {
  return typeof url === 'string' && url.trim().toLowerCase().startsWith('blob:');
}

function sanitizeCoverImageUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed || isEphemeralBlobUrl(trimmed)) return null;
  if (trimmed.startsWith('/assets/')) return `.${trimmed}`;
  return trimmed;
}

function normalizePostRecord(post) {
  if (!post) return post;
  const resolvedCover = sanitizeCoverImageUrl(post.cover_image || post.featured_image || null);
  return {
    ...post,
    cover_image: resolvedCover,
    featured_image: resolvedCover,
    tags: Array.isArray(post.tags) ? post.tags : [],
  };
}

function compressImageToDataUrl(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image file provided.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      // Preserve SVGs and small PNGs/WebPs cleanly without re-encoding
      if (file.type === 'image/svg+xml' || (file.size <= 250 * 1024 && (file.type === 'image/png' || file.type === 'image/webp'))) {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
          const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
          const targetH = Math.max(1, Math.round(img.naturalHeight * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const outMime = file.type === 'image/png' && file.size < 450 * 1024 ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(outMime, quality));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadBlogImage(file) {
  if (!file || !(file.type || '').startsWith('image/')) {
    return { success: false, error: 'Please select a valid image file (JPG, PNG, WebP, or SVG).' };
  }

  // 1. Try uploading to Supabase Storage public 'media' bucket first
  if (isSupabaseConfigured && supabase) {
    try {
      const safeName = String(file.name || 'cover.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `blog/${Date.now()}_${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from('media')
        .upload(storagePath, file, {
          cacheControl: '31536000',
          upsert: true,
          contentType: file.type,
        });

      if (!uploadErr) {
        const { data: pubData } = supabase.storage.from('media').getPublicUrl(storagePath);
        if (pubData?.publicUrl) {
          return { success: true, url: pubData.publicUrl, storage: 'supabase' };
        }
      }
    } catch {
      // Bucket may not exist yet — fall back transparently to permanent compressed data URL
    }
  }

  // 2. Reliable permanent fallback: compressed data URL stored directly in the post record
  try {
    const dataUrl = await compressImageToDataUrl(file);
    return { success: true, url: dataUrl, storage: 'embedded' };
  } catch (err) {
    return { success: false, error: err?.message || 'Failed to process image.' };
  }
}

export async function getPosts(includeDrafts = false) {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('posts').select('*').order('created_at', { ascending: false });
      if (!includeDrafts) {
        query = query.eq('status', 'published');
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map(normalizePostRecord);
      }
    } catch (err) {
      console.warn('Supabase getPosts error, falling back to local store:', err);
    }
  }

  const localPosts = getLocalData(LOCAL_STORAGE_POSTS_KEY, siteData.posts || []).map(normalizePostRecord);
  return includeDrafts ? localPosts : localPosts.filter((p) => p.status === 'published');
}

export async function getPostBySlug(slug) {
  const allPosts = await getPosts(true);
  return allPosts.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function savePost(postData) {
  const now = new Date().toISOString();
  const cleanTags = Array.isArray(postData.tags)
    ? postData.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof postData.tags === 'string'
    ? postData.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const publishedAt =
    postData.status === 'published'
      ? (postData.published_at || now)
      : (postData.published_at || null);

  const dbPayload = {
    title: String(postData.title || '').trim(),
    slug: String(postData.slug || `post-${Date.now()}`).trim(),
    excerpt: String(postData.excerpt || '').trim(),
    content: String(postData.content || ''),
    cover_image: sanitizeCoverImageUrl(postData.cover_image || postData.featured_image || null),
    category: String(postData.category || 'Clinical Engineering').trim(),
    tags: cleanTags,
    reading_time: String(postData.reading_time || '5 min read').trim(),
    status: postData.status || 'draft',
    published_at: publishedAt,
    updated_at: now,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      if (postData.id && !String(postData.id).startsWith('post-')) {
        const { data, error } = await supabase.from('posts').update(dbPayload).eq('id', postData.id).select().single();
        if (!error && data) return { success: true, post: normalizePostRecord(data) };
      } else {
        const { data, error } = await supabase.from('posts').insert([dbPayload]).select().single();
        if (!error && data) return { success: true, post: normalizePostRecord(data) };
      }
    } catch (err) {
      console.error('Supabase savePost error, saving to local fallback:', err);
    }
  }

  // Local fallback persistence
  const current = getLocalData(LOCAL_STORAGE_POSTS_KEY, siteData.posts || []);
  let savedLocal;
  let updated;
  if (postData.id) {
    savedLocal = normalizePostRecord({ ...postData, ...dbPayload });
    updated = current.map((p) => (p.id === postData.id ? { ...p, ...savedLocal } : p));
  } else {
    savedLocal = normalizePostRecord({
      ...dbPayload,
      id: `post-${Date.now()}`,
      created_at: now,
    });
    updated = [savedLocal, ...current];
  }
  saveLocalData(LOCAL_STORAGE_POSTS_KEY, updated);
  return { success: true, post: savedLocal };
}

export async function deletePost(id) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('posts').delete().eq('id', id);
    } catch (err) {
      console.error('Supabase delete error:', err);
    }
  }
  const current = getLocalData(LOCAL_STORAGE_POSTS_KEY, siteData.posts || []);
  const filtered = current.filter((p) => p.id !== id);
  saveLocalData(LOCAL_STORAGE_POSTS_KEY, filtered);
  return { success: true };
}

// ------------------------------------------------------------------------------
// 2. RESEARCH UPDATES (HIGH-LEVEL MILESTONES)
// ------------------------------------------------------------------------------
export async function getResearchUpdates(includePrivate = false) {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('research_updates').select('*').order('created_at', { ascending: false });
      if (!includePrivate) {
        query = query.eq('status', 'published').eq('visibility', 'public');
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('Supabase getResearchUpdates error, falling back:', err);
    }
  }

  const localUpdates = getLocalData(LOCAL_STORAGE_RESEARCH_KEY, siteData.researchUpdates || []);
  return includePrivate
    ? localUpdates
    : localUpdates.filter((u) => u.status === 'published' && u.visibility === 'public');
}

export async function saveResearchUpdate(updateData) {
  if (isSupabaseConfigured && supabase) {
    try {
      if (updateData.id && !updateData.id.startsWith('ru-')) {
        const { data, error } = await supabase.from('research_updates').update(updateData).eq('id', updateData.id).select().single();
        if (!error && data) return { success: true, update: data };
      } else {
        const insertPayload = { ...updateData };
        delete insertPayload.id;
        const { data, error } = await supabase.from('research_updates').insert([insertPayload]).select().single();
        if (!error && data) return { success: true, update: data };
      }
    } catch (err) {
      console.error('Supabase saveResearchUpdate error:', err);
    }
  }

  const current = getLocalData(LOCAL_STORAGE_RESEARCH_KEY, siteData.researchUpdates || []);
  let updated;
  if (updateData.id) {
    updated = current.map((u) => (u.id === updateData.id ? { ...u, ...updateData } : u));
  } else {
    const newUpdate = {
      ...updateData,
      id: `ru-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    updated = [newUpdate, ...current];
  }
  saveLocalData(LOCAL_STORAGE_RESEARCH_KEY, updated);
  return { success: true, update: updateData };
}

export async function deleteResearchUpdate(id) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('research_updates').delete().eq('id', id);
    } catch (err) {
      console.error(err);
    }
  }
  const current = getLocalData(LOCAL_STORAGE_RESEARCH_KEY, siteData.researchUpdates || []);
  saveLocalData(LOCAL_STORAGE_RESEARCH_KEY, current.filter((u) => u.id !== id));
  return { success: true };
}

// ------------------------------------------------------------------------------
// 3. DOCUMENTS & CV MANAGEMENT
// ------------------------------------------------------------------------------
export async function getDocuments() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('documents').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data;
    } catch (err) {
      console.warn('Supabase getDocuments error:', err);
    }
  }
  return getLocalData(LOCAL_STORAGE_DOCS_KEY, siteData.documents || []);
}

export async function getCurrentCV() {
  const docs = await getDocuments();
  const currentCv = docs.find((d) => d.is_current_cv || d.category === 'CV');
  return currentCv || docs[0] || null;
}

export async function saveDocument(docData) {
  if (isSupabaseConfigured && supabase) {
    try {
      if (docData.is_current_cv) {
        // Reset any other document marked as current_cv
        await supabase.from('documents').update({ is_current_cv: false }).neq('id', docData.id || '00000000-0000-0000-0000-000000000000');
      }
      if (docData.id && !docData.id.startsWith('doc-')) {
        const { data, error } = await supabase.from('documents').update(docData).eq('id', docData.id).select().single();
        if (!error && data) return { success: true, document: data };
      } else {
        const insertPayload = { ...docData };
        delete insertPayload.id;
        const { data, error } = await supabase.from('documents').insert([insertPayload]).select().single();
        if (!error && data) return { success: true, document: data };
      }
    } catch (err) {
      console.error(err);
    }
  }

  const current = getLocalData(LOCAL_STORAGE_DOCS_KEY, siteData.documents || []);
  let updated;
  if (docData.is_current_cv) {
    current.forEach((d) => (d.is_current_cv = false));
  }
  if (docData.id) {
    updated = current.map((d) => (d.id === docData.id ? { ...d, ...docData } : d));
  } else {
    const newDoc = {
      ...docData,
      id: `doc-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    updated = [newDoc, ...current];
  }
  saveLocalData(LOCAL_STORAGE_DOCS_KEY, updated);
  return { success: true, document: docData };
}

export async function deleteDocument(id) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('documents').delete().eq('id', id);
    } catch (err) {
      console.error(err);
    }
  }
  const current = getLocalData(LOCAL_STORAGE_DOCS_KEY, siteData.documents || []);
  saveLocalData(LOCAL_STORAGE_DOCS_KEY, current.filter((d) => d.id !== id));
  return { success: true };
}

// ------------------------------------------------------------------------------
// 4. MEDIA ITEMS
// ------------------------------------------------------------------------------
function normalizeMediaRecord(item) {
  if (!item) return item;
  const resolvedUrl = item.file_url || item.embed_url || '';
  return {
    ...item,
    file_url: resolvedUrl,
    embed_url: item.embed_url || resolvedUrl,
  };
}

export async function getMediaItems() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('media_items').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data.map(normalizeMediaRecord);
    } catch (err) {
      console.warn('Supabase getMediaItems error:', err);
    }
  }
  return getLocalData(LOCAL_STORAGE_MEDIA_KEY, siteData.media || []).map(normalizeMediaRecord);
}

export async function saveMediaItem(mediaData) {
  const dbPayload = {
    title: String(mediaData.title || '').trim(),
    description: String(mediaData.description || '').trim(),
    media_type: String(mediaData.media_type || 'video').trim(),
    embed_url: String(mediaData.embed_url || mediaData.file_url || '').trim(),
    category: String(mediaData.category || 'Presentation').trim(),
    status: mediaData.status || 'published',
  };

  if (isSupabaseConfigured && supabase) {
    try {
      if (mediaData.id && !String(mediaData.id).startsWith('media-')) {
        const { data, error } = await supabase.from('media_items').update(dbPayload).eq('id', mediaData.id).select().single();
        if (!error && data) return { success: true, item: normalizeMediaRecord(data) };
      } else {
        const { data, error } = await supabase.from('media_items').insert([dbPayload]).select().single();
        if (!error && data) return { success: true, item: normalizeMediaRecord(data) };
      }
    } catch (err) {
      console.error(err);
    }
  }

  const current = getLocalData(LOCAL_STORAGE_MEDIA_KEY, siteData.media || []);
  let savedLocal;
  let updated;
  if (mediaData.id) {
    savedLocal = normalizeMediaRecord({ ...mediaData, ...dbPayload, file_url: dbPayload.embed_url });
    updated = current.map((m) => (m.id === mediaData.id ? { ...m, ...savedLocal } : m));
  } else {
    savedLocal = normalizeMediaRecord({
      ...dbPayload,
      file_url: dbPayload.embed_url,
      id: `media-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    updated = [savedLocal, ...current];
  }
  saveLocalData(LOCAL_STORAGE_MEDIA_KEY, updated);
  return { success: true, item: savedLocal };
}

export async function deleteMediaItem(id) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('media_items').delete().eq('id', id);
    } catch (err) {
      console.error(err);
    }
  }
  const current = getLocalData(LOCAL_STORAGE_MEDIA_KEY, siteData.media || []);
  saveLocalData(LOCAL_STORAGE_MEDIA_KEY, current.filter((m) => m.id !== id));
  return { success: true };
}

// ------------------------------------------------------------------------------
// 5. INBOUND SUBMISSIONS: CONTACT & COLLABORATION
// ------------------------------------------------------------------------------
export async function submitContactMessage(messageData) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('contact_messages').insert([
        {
          name: messageData.name,
          email: messageData.email,
          organization: messageData.organization || '',
          category: messageData.category || 'General Inquiry',
          subject: messageData.subject,
          message: messageData.message,
          created_at: new Date().toISOString(),
        },
      ]);
      if (!error) return { success: true };
    } catch (err) {
      console.error('Supabase contact submission error:', err);
    }
  }

  // Fallback to local storage inbox
  const existing = JSON.parse(localStorage.getItem('marye_inbound_messages') || '[]');
  existing.unshift({
    id: `msg-${Date.now()}`,
    ...messageData,
    created_at: new Date().toISOString(),
  });
  localStorage.setItem('marye_inbound_messages', JSON.stringify(existing));
  return { success: true, localStored: true };
}

export async function submitCollaborationRequest(collabData) {
  const safeCollabData = {
    name: collabData.name,
    email: collabData.email,
    organization: collabData.organization,
    title: collabData.title || '',
    phone: collabData.phone || '',
    area_of_interest: collabData.area_of_interest,
    collaboration_type: collabData.collaboration_type,
    urgency_level: collabData.urgency_level || '',
    website: collabData.website || '',
    linkedin: collabData.linkedin || '',
    orcid: collabData.orcid || '',
    message: collabData.message,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      let attachmentStoragePath = null;

      if (collabData.proposal_file && collabData.proposal_file.data) {
        const fileName = `${Date.now()}_${collabData.proposal_file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('collaboration-attachments')
          .upload(fileName, collabData.proposal_file.data, {
            contentType: collabData.proposal_file.type,
          });

        if (uploadError) {
          console.error('Supabase file upload error:', uploadError);
        } else {
          attachmentStoragePath = uploadData?.path || fileName;
        }
      }

      const { error } = await supabase.from('collaboration_requests').insert([
        {
          ...safeCollabData,
          proposal_file_name: collabData.proposal_file?.name || null,
          proposal_file_size: collabData.proposal_file?.size || null,
          proposal_file_path: attachmentStoragePath,
          created_at: new Date().toISOString(),
        },
      ]);
      if (!error) return { success: true, attachmentPath: attachmentStoragePath };
    } catch (err) {
      console.error('Supabase collaboration submission error:', err);
    }
  }

  const existing = JSON.parse(localStorage.getItem('marye_inbound_collabs') || '[]');
  existing.unshift({
    id: `collab-${Date.now()}`,
    ...safeCollabData,
    proposal_file_name: collabData.proposal_file?.name || null,
    proposal_file_size: collabData.proposal_file?.size || null,
    created_at: new Date().toISOString(),
  });
  localStorage.setItem('marye_inbound_collabs', JSON.stringify(existing));
  return { success: true, localStored: true };
}

export async function getInboundMessages() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    } catch (err) {
      console.error(err);
    }
  }
  return JSON.parse(localStorage.getItem('marye_inbound_messages') || '[]');
}

export async function getInboundCollaborations() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('collaboration_requests').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    } catch (err) {
      console.error(err);
    }
  }
  return JSON.parse(localStorage.getItem('marye_inbound_collabs') || '[]');
}

// ------------------------------------------------------------------------------
// 6. UNIFIED INQUIRIES & SERVICE REQUESTS (SUPABASE + FALLBACK)
// ------------------------------------------------------------------------------
const LOCAL_STORAGE_INQUIRIES_KEY = 'marye_inbound_inquiries';

export async function submitInquiry(inquiryData) {
  let attachmentUrl = null;
  let attachmentName = inquiryData.attachment_name || null;

  if (isSupabaseConfigured && supabase) {
    try {
      if (inquiryData.attachment_file && inquiryData.attachment_file.data) {
        const cleanName = inquiryData.attachment_file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const fileName = `${Date.now()}_${cleanName}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('collaboration-attachments')
          .upload(fileName, inquiryData.attachment_file.data, {
            contentType: inquiryData.attachment_file.type || 'application/octet-stream',
          });

        if (!uploadError && uploadData) {
          attachmentUrl = uploadData.path || fileName;
          attachmentName = cleanName;
        }
      }

      const insertPayload = {
        name: inquiryData.name,
        email: inquiryData.email,
        organization: inquiryData.organization || '',
        role: inquiryData.role || '',
        country: inquiryData.country || '',
        request_type: inquiryData.request_type || 'Professional service',
        selected_service: inquiryData.selected_service || null,
        subject: inquiryData.subject || `Inquiry: ${inquiryData.request_type}`,
        message: inquiryData.message,
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
        status: 'New',
        priority: 'Normal',
        source: 'Website Contact',
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase.from('inquiries').insert([insertPayload]).select().single();

      if (!error) {
        // Trigger server-side notification without exposing any client API key
        try {
          await supabase.functions.invoke('notify-inquiry', {
            body: {
              ...insertPayload,
              submitted_at: new Date().toISOString(),
            },
          });
        } catch {
          // Edge function optional; inquiry is securely persisted in PostgreSQL
        }
        return { success: true, inquiry: data };
      }
    } catch (err) {
      console.warn('Supabase inquiry submission warning, storing locally:', err);
    }
  }

  // Fallback storage
  const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_INQUIRIES_KEY) || '[]');
  const localRecord = {
    id: `inq-${Date.now()}`,
    ...inquiryData,
    attachment_url: attachmentUrl,
    attachment_name: attachmentName,
    status: 'New',
    priority: 'Normal',
    source: 'Website Contact',
    created_at: new Date().toISOString(),
  };
  existing.unshift(localRecord);
  localStorage.setItem(LOCAL_STORAGE_INQUIRIES_KEY, JSON.stringify(existing));
  return { success: true, localStored: true, inquiry: localRecord };
}

export async function getInquiries() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    } catch (err) {
      console.warn('Supabase getInquiries error:', err);
    }
  }
  return JSON.parse(localStorage.getItem(LOCAL_STORAGE_INQUIRIES_KEY) || '[]');
}

export async function updateInquiryStatus(id, newStatus, adminNotes = null) {
  if (isSupabaseConfigured && supabase) {
    try {
      const updatePayload = { status: newStatus };
      if (adminNotes !== null) updatePayload.admin_notes = adminNotes;
      if (newStatus === 'Contacted' || newStatus === 'Completed') {
        updatePayload.replied_at = new Date().toISOString();
      }
      const { data, error } = await supabase.from('inquiries').update(updatePayload).eq('id', id).select().single();
      if (!error && data) return { success: true, inquiry: data };
    } catch (err) {
      console.error(err);
    }
  }

  const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_INQUIRIES_KEY) || '[]');
  const updated = existing.map((item) =>
    item.id === id ? { ...item, status: newStatus, admin_notes: adminNotes !== null ? adminNotes : item.admin_notes } : item
  );
  localStorage.setItem(LOCAL_STORAGE_INQUIRIES_KEY, JSON.stringify(updated));
  return { success: true };
}

// ------------------------------------------------------------------------------
// 7. BHN MEMBERSHIP APPLICATIONS (SUPABASE + FALLBACK)
// ------------------------------------------------------------------------------
const LOCAL_STORAGE_BHN_KEY = 'marye_bhn_applications';

export async function submitBhnApplication(applicationData) {
  const now = new Date().toISOString();
  const isAutoApproved = applicationData.status === 'Active' || applicationData.status === 'Approved' || applicationData.status === 'Joined';

  const payload = {
    name: applicationData.name || applicationData.full_name || '',
    full_name: applicationData.full_name || applicationData.name || '',
    email: applicationData.email || '',
    organization: applicationData.organization || applicationData.institution || '',
    institution: applicationData.institution || applicationData.organization || '',
    role: applicationData.role || applicationData.specialization || '',
    specialization: applicationData.specialization || applicationData.role || '',
    country: applicationData.country || '',
    background: applicationData.background || applicationData.professional_background || '',
    professional_background: applicationData.professional_background || applicationData.background || '',
    areas_of_interest: Array.isArray(applicationData.areas_of_interest) ? applicationData.areas_of_interest : [],
    statement_of_interest: applicationData.statement_of_interest || applicationData.message || '',
    profile_url: applicationData.profile_url || applicationData.linkedin || '',
    message: applicationData.message || '',
    status: applicationData.status || 'Pending',
    created_at: applicationData.created_at || now,
    submitted_at: applicationData.submitted_at || now,
    joined_at: isAutoApproved ? (applicationData.joined_at || now) : null,
    approved_at: isAutoApproved ? (applicationData.approved_at || now) : null,
    status_updated_at: now,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('bhn_applications').insert([payload]).select().single();
      if (!error && data) return { success: true, application: data };
    } catch (err) {
      console.warn('Supabase BHN submission error, falling back locally:', err);
    }
  }

  const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_BHN_KEY) || '[]');
  const localRecord = { id: `bhn-${Date.now()}`, ...payload };
  existing.unshift(localRecord);
  localStorage.setItem(LOCAL_STORAGE_BHN_KEY, JSON.stringify(existing));
  return { success: true, localStored: true, application: localRecord };
}

export async function getBhnApplications() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('bhn_applications').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data;
    } catch (err) {
      console.warn('Supabase getBhnApplications error:', err);
    }
  }

  const raw = localStorage.getItem(LOCAL_STORAGE_BHN_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // fallback to initial seeds below
    }
  }

  // Initial seed applications so admin has reference data
  const initialSeeds = [
    {
      id: 'bhn-demo-1',
      name: 'Dr. Selamawit Tadesse',
      full_name: 'Dr. Selamawit Tadesse',
      email: 's.tadesse@blacklion-health.org',
      organization: 'Black Lion Specialized Hospital',
      institution: 'Black Lion Specialized Hospital',
      role: 'Chief of Clinical Technology',
      specialization: 'ICU Ventilator & Anesthesia Infrastructure',
      country: 'Ethiopia',
      background: '12+ years directing biomedical engineering procurement, maintenance, and clinical safety.',
      professional_background: '12+ years directing biomedical engineering procurement, maintenance, and clinical safety.',
      areas_of_interest: ['Healthcare Technology Management', 'Equipment Procurement & Specification', 'Clinical Engineering Training'],
      statement_of_interest: 'Looking forward to standardizing hospital maintenance management and collaborating on equipment evaluation across East Africa.',
      status: 'Active',
      created_at: '2026-10-15T09:20:00.000Z',
      submitted_at: '2026-10-15T09:20:00.000Z',
      approved_at: '2026-10-16T14:15:00.000Z',
      joined_at: '2026-10-16T14:15:00.000Z',
      status_updated_at: '2026-10-16T14:15:00.000Z',
    },
    {
      id: 'bhn-demo-2',
      name: 'Eng. Kebede Mengistu',
      full_name: 'Eng. Kebede Mengistu',
      email: 'kebede.m@gondar-medtech.et',
      organization: 'University of Gondar Comprehensive Hospital',
      institution: 'University of Gondar Comprehensive Hospital',
      role: 'Biomedical Equipment Lead',
      specialization: 'Medical Imaging (CT/X-Ray) & Calibration',
      country: 'Ethiopia',
      background: 'M.Sc. in Biomedical Instrumentation, specialized in diagnostic imaging calibration and QA.',
      professional_background: 'M.Sc. in Biomedical Instrumentation, specialized in diagnostic imaging calibration and QA.',
      areas_of_interest: ['Calibration & Quality Assurance', 'Medical Equipment Lifecycle', 'Academic & Research Collaboration'],
      statement_of_interest: 'Aiming to establish joint training programs for biomedical technicians in regional hospitals.',
      status: 'Pending',
      created_at: '2026-11-04T11:45:00.000Z',
      submitted_at: '2026-11-04T11:45:00.000Z',
      joined_at: null,
      approved_at: null,
      status_updated_at: '2026-11-04T11:45:00.000Z',
    },
  ];
  localStorage.setItem(LOCAL_STORAGE_BHN_KEY, JSON.stringify(initialSeeds));
  return initialSeeds;
}

export async function updateBhnApplicationStatus(id, newStatus, adminNotes = null) {
  const now = new Date().toISOString();
  const isJoined = newStatus === 'Active' || newStatus === 'Approved' || newStatus === 'Joined';

  const updatePayload = {
    status: newStatus,
    status_updated_at: now,
    updated_at: now,
  };
  if (adminNotes !== null) updatePayload.admin_notes = adminNotes;
  if (isJoined) {
    updatePayload.approved_at = now;
    updatePayload.joined_at = now;
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('bhn_applications').update(updatePayload).eq('id', id).select().single();
      if (!error && data) return { success: true, application: data };
    } catch (err) {
      console.warn('Supabase updateBhnApplicationStatus error, using local fallback:', err);
    }
  }

  const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_BHN_KEY) || '[]');
  const updated = existing.map((item) =>
    item.id === id
      ? {
          ...item,
          ...updatePayload,
          status: newStatus,
          admin_notes: adminNotes !== null ? adminNotes : item.admin_notes,
          joined_at: isJoined ? (item.joined_at || now) : item.joined_at,
          approved_at: isJoined ? (item.approved_at || now) : item.approved_at,
          status_updated_at: now,
        }
      : item
  );
  localStorage.setItem(LOCAL_STORAGE_BHN_KEY, JSON.stringify(updated));
  return { success: true };
}

// ------------------------------------------------------------------------------
// 8. CV PDF VALIDATION & UPLOAD (REAL BINARY PDF)
// ------------------------------------------------------------------------------
export async function uploadCvPdf(file, metadata = {}) {
  if (!file) throw new Error('No file provided for CV upload');

  // Strict MIME check
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Invalid file format. Only true binary PDF files (application/pdf) are accepted.');
  }

  // Validate PDF magic bytes (%PDF-)
  const arrayBuffer = await file.slice(0, 5).arrayBuffer();
  const headerText = new TextDecoder('utf-8').decode(arrayBuffer);
  if (!headerText.startsWith('%PDF-')) {
    throw new Error('Corrupted or invalid PDF header. The file does not begin with standard %PDF- binary signature.');
  }

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `cv/${Date.now()}_${cleanName}`;
  let publicUrl = null;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(storagePath, file, {
          contentType: 'application/pdf',
          upsert: true,
        });

      if (!uploadError && uploadData) {
        const { data: urlData } = supabase.storage.from('documents').getPublicUrl(storagePath);
        publicUrl = urlData?.publicUrl || null;
      }
    } catch (err) {
      console.warn('Supabase storage upload error:', err);
    }
  }

  // If Supabase storage is unconfigured or failed, create an object URL
  if (!publicUrl) {
    publicUrl = URL.createObjectURL(file);
  }

  const docRecord = {
    title: metadata.title || 'Official Academic Curriculum Vitae — Marye Agegn',
    description: metadata.description || 'Verified academic curriculum vitae detailing clinical engineering experience, technical specifications, and graduate research trajectory.',
    category: 'CV',
    file_url: publicUrl,
    file_type: 'PDF',
    file_size: `${(file.size / 1024).toFixed(1)} KB`,
    version: metadata.version || `v${new Date().getFullYear()}.${new Date().getMonth() + 1}`,
    is_current_cv: true,
    last_updated: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    status: 'published',
  };

  const result = await saveDocument(docRecord);
  return { success: true, document: result.document || docRecord, publicUrl };
}

// ------------------------------------------------------------------------------
// 9. WEBINARS & EDUCATIONAL SESSIONS
// ------------------------------------------------------------------------------
export async function getWebinars(options = {}) {
  const { status, category, includeDrafts = false, includePrivate = false } = options;

  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('webinars').select('*').order('date', { ascending: true });
      if (!includeDrafts) {
        query = query.eq('is_published', true);
      }
      if (!includePrivate) {
        query = query.eq('visibility', 'public');
      }
      if (status && status !== 'ALL') {
        query = query.eq('status', status);
      }
      if (category && category !== 'All') {
        query = query.eq('category', category);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('Supabase getWebinars error, falling back to registry:', err);
    }
  }

  // Fallback to registry with strict privacy and status rules
  return getRegistryWebinars(options);
}

export async function getWebinarBySlug(slugOrId, options = {}) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('webinars')
        .select('*')
        .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
        .single();
      if (!error && data) {
        if (!options.includeDrafts && !data.is_published) return null;
        if (!options.includePrivate && data.visibility === 'private') return null;
        return data;
      }
    } catch (err) {
      console.warn('Supabase getWebinarBySlug error, using registry:', err);
    }
  }
  return getRegistryWebinarBySlug(slugOrId, options);
}

export async function saveWebinar(webinarData) {
  const now = new Date().toISOString();
  const isAnnounced = webinarData.status === 'UPCOMING' || webinarData.isPublished;
  const isRecordedOrUploaded =
    webinarData.status === 'RECORDED' ||
    Boolean(webinarData.recordingUrl && String(webinarData.recordingUrl).trim()) ||
    Boolean(webinarData.videoUrl && String(webinarData.videoUrl).trim());

  const enrichedData = {
    ...webinarData,
    createdAt: webinarData.createdAt || now,
    announcedAt: webinarData.announcedAt || (isAnnounced ? now : null),
    recordedAt: webinarData.recordedAt || (isRecordedOrUploaded ? now : null),
    uploadedAt: webinarData.uploadedAt || (isRecordedOrUploaded ? now : null),
    updatedAt: now,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      if (enrichedData.id && !enrichedData.id.startsWith('webinar-') && !enrichedData.id.startsWith('event-')) {
        const { data, error } = await supabase
          .from('webinars')
          .update(enrichedData)
          .eq('id', enrichedData.id)
          .select()
          .single();
        if (!error && data) return { success: true, webinar: data };
      } else {
        const insertPayload = { ...enrichedData };
        delete insertPayload.id;
        const { data, error } = await supabase.from('webinars').insert([insertPayload]).select().single();
        if (!error && data) return { success: true, webinar: data };
      }
    } catch (err) {
      console.warn('Supabase saveWebinar error, persisting to registry:', err);
    }
  }
  return saveRegistryWebinar(enrichedData);
}

export async function deleteWebinar(id) {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('webinars').delete().eq('id', id);
    } catch (err) {
      console.error('Supabase deleteWebinar error:', err);
    }
  }
  return deleteRegistryWebinar(id);
}

export { searchRegistryWebinarsAndVideos as searchWebinarsAndVideos };

// ------------------------------------------------------------------------------
// 7. ACKNOWLEDGEMENTS, REVIEWS & QUICK FEEDBACK
// ------------------------------------------------------------------------------
const LOCAL_STORAGE_REVIEWS_KEY = 'marye_portfolio_reviews';

function isUuidLike(id) {
  return typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

function readLocalReviews() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_REVIEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalReviews(items) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_REVIEWS_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Failed to save reviews locally:', e);
  }
}

export async function getReviews({ includeHidden = false, reviewType = null } = {}) {
  const localItems = readLocalReviews();
  let remoteItems = [];

  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (!includeHidden) {
        query = query.eq('status', 'published');
      }
      if (reviewType) {
        query = query.eq('review_type', reviewType);
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        remoteItems = data;
      }
    } catch {
      // Gracefully fall back to local store when table is not yet created
    }
  }

  // Merge remote + local items deduplicating by id
  const seen = new Set();
  const merged = [];
  for (const item of [...remoteItems, ...localItems]) {
    if (!item || !item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    if (!includeHidden && item.status !== 'published') continue;
    if (reviewType && item.review_type !== reviewType) continue;
    merged.push(item);
  }

  merged.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  return merged;
}

export async function submitReview(reviewData) {
  const rating = Number(reviewData?.rating || 0);
  const comment = String(reviewData?.comment || '').trim();
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return { success: false, error: 'Please select a star rating between 1 and 5.' };
  }
  if (!comment) {
    return { success: false, error: 'Please enter a short review or feedback message.' };
  }

  const reviewType = reviewData.review_type === 'quick_feedback' ? 'quick_feedback' : 'review';
  const payload = {
    reviewer_name: String(reviewData.reviewer_name || 'Anonymous Visitor').trim() || 'Anonymous Visitor',
    reviewer_role: String(reviewData.reviewer_role || '').trim(),
    organization: String(reviewData.organization || '').trim(),
    relationship: String(reviewData.relationship || (reviewType === 'quick_feedback' ? 'Website Visitor' : 'Clinical & Industry Colleague')).trim(),
    rating: Math.round(rating),
    title: String(reviewData.title || '').trim(),
    comment,
    review_type: reviewType,
    status: 'published',
    created_at: new Date().toISOString(),
  };

  let savedItem = { id: `rev-${Date.now()}`, ...payload };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('reviews').insert([payload]).select().single();
      if (!error && data) {
        savedItem = data;
      } else {
        // Fallback so Marye still receives the review/feedback in Supabase contact_messages
        await supabase.from('contact_messages').insert([
          {
            name: payload.reviewer_name,
            email: 'feedback@portfolio.local',
            organization: payload.organization || payload.reviewer_role || '',
            category: reviewType === 'quick_feedback' ? 'Quick Feedback' : 'Review & Rating',
            subject: `${payload.rating}/5 ★ — ${payload.title || payload.relationship}`,
            message: payload.comment,
            created_at: payload.created_at,
          },
        ]);
      }
    } catch {
      // Keep local fallback seamlessly
    }
  }

  const current = readLocalReviews();
  writeLocalReviews([savedItem, ...current.filter((r) => r.id !== savedItem.id)]);
  return { success: true, review: savedItem };
}

export async function updateReviewStatus(id, status) {
  const nextStatus = status === 'hidden' ? 'hidden' : 'published';
  if (isSupabaseConfigured && supabase && isUuidLike(id)) {
    try {
      await supabase.from('reviews').update({ status: nextStatus }).eq('id', id);
    } catch {
      // Keep local sync
    }
  }
  const current = readLocalReviews();
  const updated = current.map((r) => (r.id === id ? { ...r, status: nextStatus } : r));
  writeLocalReviews(updated);
  return { success: true };
}

export async function deleteReview(id) {
  if (isSupabaseConfigured && supabase && isUuidLike(id)) {
    try {
      await supabase.from('reviews').delete().eq('id', id);
    } catch {
      // Keep local sync
    }
  }
  const current = readLocalReviews();
  writeLocalReviews(current.filter((r) => r.id !== id));
  return { success: true };
}

