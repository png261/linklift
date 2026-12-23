export type FormatId = 'markdown' | 'rich' | 'html' | 'text' | 'url';

export interface Page {
  title: string;
  url: string;
}

export interface LinkOutput {
  /** Plain-text clipboard content. */
  text: string;
  /** Optional rich (text/html) clipboard content. */
  html?: string;
}

export const FORMATS: { id: FormatId; label: string; hint: string; badge: string }[] = [
  { id: 'markdown', label: 'Markdown', hint: '[Title](url)', badge: '[ ]' },
  { id: 'rich', label: 'Rich text link', hint: 'Clickable link for Docs, Gmail, Notion', badge: 'Aa' },
  { id: 'html', label: 'HTML', hint: '<a href="url">Title</a>', badge: '</>' },
  { id: 'text', label: 'Title and URL', hint: 'Title, then the URL on a new line', badge: 'T↵' },
  { id: 'url', label: 'URL only', hint: 'Just the address', badge: '://' },
];

const TRACKING_EXACT = new Set([
  'fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'twclid', 'ttclid',
  'igshid', 'mc_cid', 'mc_eid', 'yclid', '_hsenc', '_hsmi', 'oly_anon_id', 'oly_enc_id',
  'vero_id', 'mkt_tok', 'srsltid', 'si',
]);
const TRACKING_PREFIXES = ['utm_', 'pk_', 'hsa_'];

/** Removes well-known tracking parameters. Returns the input unchanged if it is not a web URL. */
export function cleanUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return raw;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return raw;

  let changed = false;
  for (const key of [...url.searchParams.keys()]) {
    const k = key.toLowerCase();
    if (TRACKING_EXACT.has(k) || TRACKING_PREFIXES.some((p) => k.startsWith(p))) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  return changed ? url.toString() : raw;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeMarkdownText = (s: string) => s.replace(/([\\\[\]])/g, '\\$1');
const escapeMarkdownUrl = (s: string) => s.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/ /g, '%20');

export function buildLink(format: FormatId, page: Page): LinkOutput {
  const title = page.title.trim().replace(/\s+/g, ' ') || page.url;
  const { url } = page;
  const anchor = `<a href="${escapeHtml(url)}">${escapeHtml(title)}</a>`;

  switch (format) {
    case 'markdown':
      return { text: `[${escapeMarkdownText(title)}](${escapeMarkdownUrl(url)})` };
    case 'rich':
      return { text: `${title}\n${url}`, html: anchor };
    case 'html':
      return { text: anchor };
    case 'text':
      return { text: `${title}\n${url}` };
    case 'url':
      return { text: url };
  }
}
