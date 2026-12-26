import sanitizeHtml from 'sanitize-html';
import { BLOCKS, newBlockId } from '../blocks/registry.js';

const RICH_OPTIONS = {
  allowedTags: [
    'p', 'br', 'hr', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote',
    'ul', 'ol', 'li', 'a', 'img', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const external = /^https?:\/\//i.test(attribs.href || '');
      return {
        tagName,
        attribs: external ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : { href: attribs.href || '#' },
      };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy' } }),
  },
};

/** Clean HTML coming from the rich text editor. */
export function cleanRichText(html) {
  if (!html) return '';
  return sanitizeHtml(String(html), RICH_OPTIONS).trim();
}

const str = (v, max = 5000) => (v == null ? '' : String(v).slice(0, max));

function cleanFields(fields, data = {}) {
  const out = {};
  for (const field of fields) {
    const value = data?.[field.name];
    switch (field.type) {
      case 'richtext':
        out[field.name] = cleanRichText(value);
        break;
      case 'toggle':
        out[field.name] = Boolean(value);
        break;
      case 'number': {
        const n = Number(value);
        out[field.name] = Number.isFinite(n) ? n : 0;
        break;
      }
      case 'list':
        out[field.name] = Array.isArray(value)
          ? value.slice(0, 200).map((item) => cleanFields(field.fields, item))
          : [];
        break;
      case 'select': {
        const allowed = (field.options || []).map((o) => o.value);
        out[field.name] = allowed.includes(value) ? value : allowed[0] ?? '';
        break;
      }
      default:
        // text, textarea, image, icon — plain strings. "html" block code is stored as typed.
        out[field.name] = str(value, 20000);
    }
  }
  return out;
}

/** Validate and clean the blocks array sent by the page builder. */
export function cleanBlocks(blocks) {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .filter((b) => b && BLOCKS[b.type])
    .slice(0, 100)
    .map((b) => ({
      id: typeof b.id === 'string' && b.id ? b.id.slice(0, 60) : newBlockId(),
      type: b.type,
      hidden: Boolean(b.hidden),
      data: cleanFields(BLOCKS[b.type].fields, b.data),
    }));
}
