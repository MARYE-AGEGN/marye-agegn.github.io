import React from 'react';

export function sanitizeMathSymbols(input = '') {
  if (!input || typeof input !== 'string') return '';
  const replaceCmds = (s) =>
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

  let out = input.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => replaceCmds(inner).trim());
  out = out.replace(/\$([^$\n]+?)\$/g, (match, inner) => {
    const hasLatexOrMath = /\\[a-zA-Z]+|[=<>^_±≥≤×÷]|Hz|dB|mV|μV|uV|kHz|ms|mm|cm/.test(inner);
    if (hasLatexOrMath || !/^\d[\d,.]*$/.test(inner.trim())) {
      return replaceCmds(inner).trim();
    }
    return match;
  });
  return replaceCmds(out);
}

function isSafeHref(url = '') {
  return /^(https?:\/\/|mailto:|#)/i.test(String(url).trim());
}

export function renderInlineFormatting(rawLine, keyPrefix = 'il') {
  const line = sanitizeMathSymbols(rawLine);
  const pattern = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = line.split(pattern);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (isSafeHref(href)) {
        const isExternal = /^https?:\/\//i.test(href);
        return (
          <a
            key={key}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            style={{ color: '#0369a1', fontWeight: 600, textDecoration: 'underline' }}
          >
            {label}
          </a>
        );
      }
      return label;
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          style={{
            background: '#f1f5f9',
            color: '#0f172a',
            padding: '1px 5px',
            borderRadius: '4px',
            fontSize: '0.88em',
            fontFamily: 'var(--font-family-mono, monospace)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} style={{ color: '#0f172a', fontWeight: 700 }}>
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    return part.replace(/\*\*/g, '');
  });
}

export function renderRichMarkdown(rawText, { compact = false } = {}) {
  const cleaned = sanitizeMathSymbols(String(rawText || ''));
  const lines = cleaned.split(/\r?\n/);
  const nodes = [];
  let listType = null;
  let listItems = [];

  const flushList = (idx) => {
    if (!listType || listItems.length === 0) return;
    const ListTag = listType;
    nodes.push(
      <ListTag
        key={`list-${idx}`}
        style={{
          margin: compact ? '4px 0 8px 0' : '6px 0 14px 0',
          paddingLeft: compact ? '18px' : '22px',
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? '4px' : '6px',
          listStyleType: listType === 'ul' ? 'disc' : 'decimal',
        }}
      >
        {listItems.map((item, i) => (
          <li key={`li-${idx}-${i}`} style={{ lineHeight: compact ? 1.5 : 1.7, color: '#1e293b' }}>
            {renderInlineFormatting(item, `li-${idx}-${i}`)}
          </li>
        ))}
      </ListTag>
    );
    listType = null;
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList(idx);
      return;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushList(idx);
      nodes.push(
        <hr
          key={`hr-${idx}`}
          style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: compact ? '8px 0' : '16px 0' }}
        />
      );
      return;
    }

    const blockquoteMatch = trimmed.match(/^>\s+(.+)$/);
    if (blockquoteMatch) {
      flushList(idx);
      nodes.push(
        <blockquote
          key={`bq-${idx}`}
          style={{
            margin: compact ? '6px 0' : '12px 0',
            padding: compact ? '6px 10px' : '10px 14px',
            borderLeft: '3px solid #0284c7',
            background: '#f0f9ff',
            color: '#0f172a',
            borderRadius: '0 6px 6px 0',
            fontStyle: 'italic',
            lineHeight: compact ? 1.5 : 1.65,
          }}
        >
          {renderInlineFormatting(blockquoteMatch[1], `bq-${idx}`)}
        </blockquote>
      );
      return;
    }

    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushList(idx);
      nodes.push(
        <h3
          key={`h-${idx}`}
          style={{
            fontSize: compact ? '0.82rem' : '1.12rem',
            fontWeight: 700,
            color: '#0369a1',
            margin: nodes.length > 0 ? (compact ? '10px 0 4px 0' : '18px 0 8px 0') : '0 0 6px 0',
            lineHeight: 1.35,
          }}
        >
          {renderInlineFormatting(headingMatch[1], `h-${idx}`)}
        </h3>
      );
      return;
    }

    const ulMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        flushList(idx);
        listType = 'ul';
      }
      listItems.push(ulMatch[1]);
      return;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        flushList(idx);
        listType = 'ol';
      }
      listItems.push(olMatch[1]);
      return;
    }

    flushList(idx);
    nodes.push(
      <p
        key={`p-${idx}`}
        style={{
          margin: compact ? '0 0 6px 0' : '0 0 12px 0',
          lineHeight: compact ? 1.55 : 1.75,
          color: '#1e293b',
        }}
      >
        {renderInlineFormatting(trimmed, `p-${idx}`)}
      </p>
    );
  });

  flushList('end');
  return nodes;
}

export default renderRichMarkdown;
