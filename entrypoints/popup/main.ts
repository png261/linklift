import './style.css';
import { FORMATS, buildLink, cleanUrl, type FormatId, type LinkOutput, type Page } from '@/utils/formats';

interface Settings {
  format: FormatId;
  strip: boolean;
  auto: boolean;
}
const DEFAULTS: Settings = { format: 'markdown', strip: true, auto: true };

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const statusEl = $('status');
const previewEl = $('preview');
const cardEl = $('card');
const avatarEl = $('avatar');
const pageTitleEl = $('page-title');
const pageHostEl = $('page-host');
const formatsEl = $('formats');
const stripEl = $<HTMLInputElement>('strip');
const autoEl = $<HTMLInputElement>('auto');

let settings: Settings = { ...DEFAULTS };
let page: Page | null = null;

async function loadSettings(): Promise<Settings> {
  try {
    const stored = await browser.storage.sync.get(DEFAULTS as unknown as Record<string, unknown>);
    return { ...DEFAULTS, ...(stored as Partial<Settings>) };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch };
  browser.storage.sync.set(patch).catch(() => {});
}

async function getPage(): Promise<Page | null> {
  if (import.meta.env.DEV) {
    // Development builds only: lets the popup be opened as a normal tab for testing.
    const params = new URLSearchParams(location.search);
    const url = params.get('url');
    if (url) return { url, title: params.get('title') ?? '' };
  }
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  return tab?.url ? { url: tab.url, title: tab.title ?? '' } : null;
}

function currentOutput(format: FormatId): LinkOutput | null {
  if (!page) return null;
  const url = settings.strip ? cleanUrl(page.url) : page.url;
  return buildLink(format, { title: page.title, url });
}

function legacyCopy(out: LinkOutput): boolean {
  const onCopy = (e: ClipboardEvent) => {
    e.clipboardData?.setData('text/plain', out.text);
    if (out.html) e.clipboardData?.setData('text/html', out.html);
    e.preventDefault();
  };
  document.addEventListener('copy', onCopy);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.removeEventListener('copy', onCopy);
  }
}

async function writeClipboard(out: LinkOutput): Promise<boolean> {
  try {
    if (out.html) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([out.text], { type: 'text/plain' }),
          'text/html': new Blob([out.html], { type: 'text/html' }),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(out.text);
    }
    return true;
  } catch {
    return legacyCopy(out);
  }
}

function setStatus(text: string, kind: 'ok' | 'idle' | 'error' = 'idle') {
  statusEl.textContent = text;
  statusEl.dataset.kind = kind;
  if (kind === 'ok') {
    // Restart the confirmation animation on every successful copy.
    for (const el of [statusEl, cardEl]) {
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
    }
  }
}

function hostOf(url: string): string {
  try {
    const { host, protocol } = new URL(url);
    return host.replace(/^www\./, '') || protocol.replace(':', '');
  } catch {
    return '';
  }
}

function renderPage() {
  if (!page) return;
  const host = hostOf(page.url);
  pageTitleEl.textContent = page.title.trim() || host || page.url;
  pageHostEl.textContent = host;
  avatarEl.textContent = (host[0] ?? '?').toUpperCase();
}

function render() {
  const out = currentOutput(settings.format);
  previewEl.textContent = out?.text ?? '';
  for (const button of formatsEl.querySelectorAll<HTMLButtonElement>('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.format === settings.format));
    button.disabled = !page;
  }
}

/** Copies in the given format. `quiet` is for the automatic copy on open, which may be refused by the browser. */
async function copy(format: FormatId, quiet = false): Promise<boolean> {
  if (format !== settings.format) saveSettings({ format });
  render();
  const out = currentOutput(format);
  if (!out) return false;
  const ok = await writeClipboard(out);
  if (ok) setStatus('Copied', 'ok');
  else if (quiet) setStatus('Pick a format to copy');
  else setStatus('Copy failed', 'error');
  return ok;
}

function buildFormatButtons() {
  FORMATS.forEach((format, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.format = format.id;

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = format.badge;
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = format.label;
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = format.hint;
    const key = document.createElement('kbd');
    key.textContent = String(index + 1);

    const text = document.createElement('span');
    text.className = 'text';
    text.append(label, hint);
    button.append(badge, text, key);
    button.addEventListener('click', () => copy(format.id));
    formatsEl.append(button);
  });
}

document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const format = FORMATS[Number(e.key) - 1];
  if (format && page) {
    e.preventDefault();
    copy(format.id);
  }
});

stripEl.addEventListener('change', () => {
  saveSettings({ strip: stripEl.checked });
  copy(settings.format);
});
autoEl.addEventListener('change', () => saveSettings({ auto: autoEl.checked }));

async function init() {
  buildFormatButtons();
  [settings, page] = await Promise.all([loadSettings(), getPage().catch(() => null)]);
  stripEl.checked = settings.strip;
  autoEl.checked = settings.auto;
  renderPage();
  render();

  if (!page) {
    cardEl.classList.add('empty');
    previewEl.textContent = 'This page has no address that can be copied.';
    setStatus('Unavailable', 'error');
    return;
  }
  if (!settings.auto) {
    setStatus('Pick a format to copy');
  } else if (!(await copy(settings.format, true))) {
    // The browser refuses clipboard writes until the popup has focus, so try once more when it arrives.
    window.addEventListener('focus', () => copy(settings.format, true), { once: true });
  }
}

init();
