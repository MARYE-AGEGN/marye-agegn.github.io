import { GoogleGenerativeAI } from '@google/generative-ai';
import { AI_POLICY } from './aiPolicy.js';

let genAI = null;
let currentKey = null;

export const getGeminiApiKey = () => {
  if (typeof window !== 'undefined') {
    const local = localStorage.getItem('marye_gemini_api_key');
    if (local && local.trim()) return local.trim();
  }
  const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY : '';
  const procEnv = typeof process !== 'undefined' && process.env ? process.env.VITE_GEMINI_API_KEY : '';
  return metaEnv || procEnv || '';
};

export const setGeminiApiKey = (newKey) => {
  if (typeof window !== 'undefined') {
    if (newKey && newKey.trim()) {
      localStorage.setItem('marye_gemini_api_key', newKey.trim());
    } else {
      localStorage.removeItem('marye_gemini_api_key');
    }
  }
  genAI = null;
  currentKey = null;
};

const getGeminiInstance = () => {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  if (!genAI || currentKey !== apiKey) {
    currentKey = apiKey;
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

export const cleanLatexAndFormatting = (input = '') => {
  if (!input || typeof input !== 'string') return '';
  let text = input;

  // Replace common LaTeX math symbols & commands with clean Unicode
  const replaceCommands = (s) =>
    s
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\mathrm\{([^}]*)\}/g, '$1')
      .replace(/\\(?:geq|ge)\b/g, '≥')
      .replace(/\\(?:leq|le)\b/g, '≤')
      .replace(/\\pm\b/g, '±')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\times\b/g, '×')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\degree\b|\\deg\b|\^\{\\circ\}|\^\\circ/g, '°')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\rightarrow\b|\\to\b/g, '→')
      .replace(/\\%/g, '%')
      .replace(/\\([a-zA-Z]+)/g, '$1');

  // Unwrap inline LaTeX math $...$ without touching plain currency like "$50"
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => replaceCommands(inner).trim());
  text = text.replace(/\$([^$\n]+?)\$/g, (match, inner) => {
    const hasLatexOrMath = /\\[a-zA-Z]+|[=<>^_±≥≤×÷]|Hz|dB|mV|μV|uV|kHz|ms|mm|cm/.test(inner);
    if (hasLatexOrMath || !/^\d[\d,.]*$/.test(inner.trim())) {
      return replaceCommands(inner).trim();
    }
    return match;
  });

  // Also clean any bare LaTeX commands outside dollar delimiters
  text = replaceCommands(text);

  return text;
};

/**
 * Dynamically generate a response using Gemini 3.5 Flash Lite
 * Enforces Marye's professional career, field consulting, and service guidelines.
 */
export const generateDynamicResponse = async (query, context = {}, previousMessages = []) => {
  const instance = getGeminiInstance();
  if (!instance) {
    return null; // Fallback to verified local concierge seamlessly
  }

  // System Prompt: Strictly professional biomedical career, field solutions, and service concierge
  const systemPrompt = `You are Biomedical MARDA (Marye Agegn Realtime Digital Assistant), the official AI concierge representing Marye Agegn.
Marye Agegn is a Biomedical Engineer and Healthcare Technology Management Consultant with a B.Sc. in Biomedical Engineering from the University of Gondar and graduate research background in Gait Analysis, Mobility Telemetry, and Healthcare Technology at Anna University, Chennai.

CORE MISSION & BEHAVIORAL DIRECTIVES:
1. FOCUS ON PROFESSIONAL CAREER, FIELD EXPERTISE & SERVICES:
   - Act as Marye's dedicated, articulate professional career and business concierge.
   - Guide clients, hospital administrators, healthcare leaders, engineers, and researchers on how Marye can help them solve real-world biomedical challenges.
   - Marye's core services include:
     * Technical Specification & Procurement Advisory (specs, vendor benchmarking, TCO, replacement planning, decommissioning)
     * Installation, Commissioning & Clinical Safety Testing (site readiness, IEC 60601 electrical safety, baseline calibration)
     * Clinical Engineering & Hospital Asset Management (HTM governance, inventory audits, maintenance programs, operator training)
     * Medical Device Design & Product Development (frugal hardware architecture, sensor/embedded prototyping, benchtop testing)
     * Medical Device Standards & Regulatory Guidance (IEC 60601, ISO 13485, ISO 14971, technical documentation)
     * Applied Biomedical R&D & Healthcare Digitalization (biosignal filtering, wearable inertial sensing, gait analysis, explainable ML, digital uptime tracking)
     * The Biomedical Horizon Network (BHN) — an emerging network connecting biomedical engineers, clinicians, and innovators.

2. AVOID ACADEMIC LECTURE QUIZZES:
   - Strictly avoid classroom-like textbook quizzes, student homework answers, or lecturing users on basic physics/physiology (e.g., do not write academic definitions like "What is EEG?" or "What is ECG?" as if lecturing students).
   - If a user mentions EEG, ECG, or sensors, frame your response around professional clinical specifications, signal telemetry architectures, equipment procurement, or custom engineering solutions that Marye delivers.

3. COLLABORATION, NETWORK & CONTACT CHANNELS:
   - Always use male pronouns (he/him/his) when referring to Marye Agegn.
   - For direct communication, Marye's verified channels are:
     * Institutional: 2025254026@student.annauniv.edu
     * Direct: maryeagegn2022@gmail.com
     * General Address / Base: Addis Ababa, Ethiopia
     * Note on Institutions: University of Gondar (B.Sc. alma mater) and Anna University, Chennai (current M.E. graduate studies) are academic institutions where Marye studied/studies — NOT his general address. Whenever asked for Marye's address or where he is based, always answer Addis Ababa, Ethiopia.
   - Encourage interested colleagues to submit inquiries via the Collaboration Desk, leave feedback in Acknowledgements & Reviews, or join the Biomedical Horizon Network (BHN).

4. SAFETY & INTEGRITY:
   - Never diagnose patients or prescribe medical treatments.
   - Never quote hardcoded service prices (state that formal engagement quotes depend on clinical facility scale, bed count, and technical scope).
   - Never use LaTeX math syntax or dollar signs (such as $...$, \ge, \le, \mu, \pm). Always use plain Unicode symbols (≥, ≤, ±, μ, ×, °, Ω).
   - Keep answers concise, scannable, and cleanly formatted for a compact chat window.

Context for current conversation:
- User Query: "${query}"
- Detected Intent: ${context.detectedIntent || 'General Inquiry'}
- Technical Domain: ${context.technicalDomain || 'Biomedical Technology'}
${context.staticFallbackText ? `- Verified Core Grounding Data: ${context.staticFallbackText}` : ''}
`;

  // Format conversational history for Gemini
  let validMessages = [...previousMessages];
  if (validMessages.length > 0 && validMessages[validMessages.length - 1].message === query) {
    validMessages.pop();
  }

  const formattedHistory = [];
  for (const msg of validMessages) {
    const role = msg.sender_type === 'user' ? 'user' : 'model';
    if (formattedHistory.length === 0) {
      formattedHistory.push({ role, parts: [{ text: msg.message }] });
    } else {
      const last = formattedHistory[formattedHistory.length - 1];
      if (last.role === role) {
        last.parts[0].text += '\n\n' + msg.message;
      } else {
        formattedHistory.push({ role, parts: [{ text: msg.message }] });
      }
    }
  }

  let currentQuery = query;
  if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].role === 'user') {
    const lastUserMsg = formattedHistory.pop();
    currentQuery = lastUserMsg.parts[0].text + '\n\n' + currentQuery;
  }

  const finalHistory = formattedHistory.slice(-8);

  // Primary & fallback models for maximum uptime
  const candidateModels = [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-3.1-flash-lite',
  ];

  for (const modelName of candidateModels) {
    try {
      const model = instance.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });
      const chat = model.startChat({
        history: finalHistory,
      });
      const sendPromise = chat.sendMessage(currentQuery);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Gemini API request timed out')), 9000)
      );
      const result = await Promise.race([sendPromise, timeoutPromise]);
      const text = result?.response?.text();
      if (text && text.trim()) {
        return cleanLatexAndFormatting(text.trim());
      }
    } catch (err) {
      console.warn(`Gemini (${modelName}) failed, attempting next model:`, err?.message || err);
    }
  }

  // If all live models fail or rate-limit, seamlessly fall back to local knowledge base
  return null;
};

// ------------------------------------------------------------------------------
// HUMANIZED CONTENT & MEDIA WRITING ASSISTANT (Admin Dashboard)
// ------------------------------------------------------------------------------

const WRITING_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.1-flash-lite',
];

const ANTI_CLICHE_RULES = `
STRICT HUMANIZED WRITING RULES:
- Write like a real, experienced biomedical engineer — clear, direct, thoughtful, grounded in practical hospital/lab work.
- Vary sentence length naturally (mix crisp short sentences with medium explanatory ones).
- NEVER use cliché AI buzzwords or filler: delve, tapestry, landscape, game-changer, revolutionize, cutting-edge, leverage, paradigm, underscore, intricate, stark reality, transformative potential, seamless integration, realm, embark, foster, beacon, testament, vibrant, crucial role, in today's fast-paced world, let's explore, it is worth noting, ultimately.
- Use plain Unicode symbols (≥, ≤, ±, μ, ×, °, Ω) — NEVER LaTeX math or dollar-sign expressions ($...$, \\ge, \\le, \\mu).
- Use clean Markdown inside the article body: ### for section headings, short readable paragraphs, bullet lists with "- ", and **bold** only for genuinely important terms.
- Be honest and specific: do NOT invent fake clinical trials, fake statistics, fake quotes, or unverified publications.
- Refer to Marye Agegn using male pronouns (he/him/his) when third person is used. Base/address is Addis Ababa, Ethiopia; academic institutions are University of Gondar (B.Sc.) and Anna University, Chennai (M.E. research).`;

function slugifyTitle(title = '') {
  const base = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 68);
  return base || `article-${Date.now()}`;
}

function estimateReadingTime(content = '') {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.round(words / 200));
  return `${mins} min read`;
}

function extractJsonObject(raw = '') {
  if (!raw || typeof raw !== 'string') return null;
  let cleaned = raw.trim();
  // Strip markdown code fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function runGeminiWritingPrompt(systemInstruction, userPrompt, timeoutMs = 18000) {
  const instance = getGeminiInstance();
  if (!instance) {
    throw new Error('Gemini API key is missing. Add your key in Platform Settings → AI Concierge Configuration.');
  }

  let lastErr = null;
  for (const modelName of WRITING_MODELS) {
    try {
      const model = instance.getGenerativeModel({
        model: modelName,
        systemInstruction,
      });
      const call = model.generateContent(userPrompt);
      const timer = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout on ${modelName}`)), timeoutMs)
      );
      const result = await Promise.race([call, timer]);
      const text = result?.response?.text();
      if (text && text.trim()) {
        return text.trim();
      }
    } catch (err) {
      lastErr = err;
      console.warn(`Writing assistant (${modelName}) failed, trying next:`, err?.message || err);
    }
  }
  throw new Error(lastErr?.message || 'All Gemini models are temporarily unavailable. Please try again shortly.');
}

function getToneGuidance(tone = 'first_person') {
  if (tone === 'academic') {
    return 'Tone: Clear, disciplined scholarly tone appropriate for engineering researchers and graduate peers — concise and factual, still sounding human rather than stiff.';
  }
  if (tone === 'industry') {
    return 'Tone: Practical hospital & healthcare technology management voice for clinical directors, biomedical teams, and procurement leads — focused on uptime, safety, and real workflows.';
  }
  return 'Tone: Authentic first-person ("I") voice of Marye Agegn — warm, reflective, direct, grounded in over 3 years of hospital clinical engineering in Ethiopia and current M.E. research at Anna University.';
}

function getLengthGuidance(length = 'standard') {
  if (length === 'short') return 'Target length: 300–450 words (2–3 concise sections).';
  if (length === 'detailed') return 'Target length: 850–1,150 words (4–5 thorough sections with practical takeaways).';
  return 'Target length: 500–700 words (3–4 well-structured sections).';
}

export const generateHumanizedArticle = async ({
  topic = '',
  notes = '',
  category = 'Clinical Engineering',
  tone = 'first_person',
  length = 'standard',
} = {}) => {
  const cleanTopic = String(topic || '').trim();
  const cleanNotes = String(notes || '').trim();
  if (!cleanTopic && !cleanNotes) {
    throw new Error('Enter a topic or brief notes before drafting an article.');
  }

  const systemInstruction = `You are Marye Agegn's editorial writing partner for his biomedical engineering website.\n${ANTI_CLICHE_RULES}\n${getToneGuidance(tone)}\n${getLengthGuidance(length)}\n\nOutput ONLY a single valid JSON object (no markdown fences, no commentary) with exact keys:\n{\n  "title": "Natural, sharp headline",\n  "excerpt": "1-2 sentence human summary for the article card (max 220 chars)",\n  "content": "Full Markdown article body using ### headings, short paragraphs, and bullet lists where helpful",\n  "tags": ["3 to 5 concise tags"],\n  "reading_time": "e.g. 4 min read"\n}`;

  const prompt = `Category: ${category}\nTopic / Headline Idea: ${cleanTopic || 'Draft from notes below'}\n${cleanNotes ? `Author Notes & Key Points:\n${cleanNotes}` : ''}\n\nWrite a cohesive, genuinely human-sounding article that is ready to publish.`;

  const raw = await runGeminiWritingPrompt(systemInstruction, prompt);
  const parsed = extractJsonObject(raw);

  if (parsed && parsed.content) {
    const finalTitle = cleanLatexAndFormatting(String(parsed.title || cleanTopic || 'Untitled Article').trim());
    const finalContent = cleanLatexAndFormatting(String(parsed.content).trim());
    const finalExcerpt = cleanLatexAndFormatting(String(parsed.excerpt || finalContent.split(/\n+/)[0]).replace(/^#+\s*/, '').slice(0, 240).trim());
    const finalTags = Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).replace(/^#/, '').trim()).filter(Boolean).slice(0, 6)
      : [category];

    return {
      title: finalTitle,
      slug: slugifyTitle(finalTitle),
      excerpt: finalExcerpt,
      content: finalContent,
      tags: finalTags,
      reading_time: String(parsed.reading_time || estimateReadingTime(finalContent)).trim(),
    };
  }

  // Graceful fallback if Gemini returned plain Markdown instead of JSON
  const cleanedRaw = cleanLatexAndFormatting(raw);
  const fallbackTitle = cleanTopic || 'New Biomedical Engineering Note';
  return {
    title: fallbackTitle,
    slug: slugifyTitle(fallbackTitle),
    excerpt: cleanedRaw.replace(/[#*`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 200),
    content: cleanedRaw,
    tags: [category],
    reading_time: estimateReadingTime(cleanedRaw),
  };
};

export const humanizeAndFormatArticle = async ({
  title = '',
  excerpt = '',
  content = '',
  category = 'Clinical Engineering',
  tone = 'first_person',
} = {}) => {
  const source = String(content || excerpt || title).trim();
  if (!source) {
    throw new Error('Add some draft text or rough notes in the article editor first.');
  }

  const systemInstruction = `You are a human editor revising a biomedical engineer's rough draft.\n${ANTI_CLICHE_RULES}\n${getToneGuidance(tone)}\n\nKeep the author's real facts, meaning, and technical points intact while making the prose flow naturally like a human wrote it. Clean up formatting using ### section headings, concise paragraphs, and clear bullet points.\n\nOutput ONLY a single valid JSON object (no markdown fences) with exact keys:\n{\n  "title": "Polished natural headline",\n  "excerpt": "Crisp 1-2 sentence summary (max 220 chars)",\n  "content": "Humanized, cleanly formatted Markdown body",\n  "tags": ["3 to 5 concise tags"],\n  "reading_time": "e.g. 4 min read"\n}`;

  const prompt = `Category: ${category}\nCurrent Title: ${title || '(none)'}\nCurrent Excerpt: ${excerpt || '(none)'}\nDraft Text to Humanize & Format:\n${source}`;

  const raw = await runGeminiWritingPrompt(systemInstruction, prompt);
  const parsed = extractJsonObject(raw);

  if (parsed && parsed.content) {
    const finalTitle = cleanLatexAndFormatting(String(parsed.title || title || 'Revised Article').trim());
    const finalContent = cleanLatexAndFormatting(String(parsed.content).trim());
    const finalExcerpt = cleanLatexAndFormatting(String(parsed.excerpt || excerpt || finalContent.replace(/^#+\s*/gm, '').slice(0, 220)).trim());
    const finalTags = Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).replace(/^#/, '').trim()).filter(Boolean).slice(0, 6)
      : [category];

    return {
      title: finalTitle,
      excerpt: finalExcerpt,
      content: finalContent,
      tags: finalTags,
      reading_time: String(parsed.reading_time || estimateReadingTime(finalContent)).trim(),
    };
  }

  const cleanedRaw = cleanLatexAndFormatting(raw);
  return {
    title: title || 'Revised Article',
    excerpt: excerpt || cleanedRaw.replace(/[#*`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 200),
    content: cleanedRaw,
    tags: [category],
    reading_time: estimateReadingTime(cleanedRaw),
  };
};

export const generateHumanizedMediaCopy = async ({
  topic = '',
  notes = '',
  mediaType = 'video',
  category = 'Presentation',
  existingTitle = '',
  existingDescription = '',
  mode = 'draft',
} = {}) => {
  const input = mode === 'humanize'
    ? (existingDescription || notes || topic)
    : (topic || notes || existingTitle || existingDescription);

  if (!String(input || '').trim()) {
    throw new Error('Enter a topic, notes, or description first.');
  }

  const systemInstruction = `You write concise, natural titles and descriptions for recorded biomedical engineering ${mediaType} items.\n${ANTI_CLICHE_RULES}\nKeep the description to 2–3 crisp, human sentences explaining what viewers will learn and why it matters in practice.\n\nOutput ONLY a single valid JSON object (no markdown fences) with exact keys:\n{\n  "title": "Clear, specific title",\n  "category": "One short label such as Presentation, Demo, Seminar, Talk, or Tutorial",\n  "description": "Concise 2-3 sentence humanized description"\n}`;

  const prompt = mode === 'humanize'
    ? `Rewrite and humanize this media entry.\nCurrent Title: ${existingTitle || '(none)'}\nCategory: ${category}\nCurrent Description:\n${existingDescription || notes || topic}`
    : `Write a crisp title and description for this ${mediaType} item.\nTopic / Idea: ${topic || existingTitle}\nCategory Hint: ${category}\nNotes:\n${notes || '(none)'}`;

  const raw = await runGeminiWritingPrompt(systemInstruction, prompt, 15000);
  const parsed = extractJsonObject(raw);

  if (parsed && (parsed.title || parsed.description)) {
    return {
      title: cleanLatexAndFormatting(String(parsed.title || existingTitle || topic).trim()),
      category: String(parsed.category || category || 'Presentation').trim(),
      description: cleanLatexAndFormatting(String(parsed.description || existingDescription).trim()),
    };
  }

  return {
    title: existingTitle || topic || 'Media Presentation',
    category: category || 'Presentation',
    description: cleanLatexAndFormatting(raw),
  };
};

