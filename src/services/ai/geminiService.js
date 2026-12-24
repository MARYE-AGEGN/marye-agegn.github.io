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

