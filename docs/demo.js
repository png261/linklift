// Mirrors utils/formats.ts so the demo shows exactly what the extension copies.
(() => {
  const page = {
    title: 'Markdown - Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Markdown?utm_source=newsletter&fbclid=abc123',
  };
  const TRACKING = new Set(['fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'twclid', 'ttclid', 'igshid', 'mc_cid', 'mc_eid', 'yclid', '_hsenc', '_hsmi', 'mkt_tok', 'srsltid', 'si']);
  const PREFIXES = ['utm_', 'pk_', 'hsa_'];
  const clean = (raw) => {
    const url = new URL(raw);
    for (const key of [...url.searchParams.keys()]) {
      const k = key.toLowerCase();
      if (TRACKING.has(k) || PREFIXES.some((p) => k.startsWith(p))) url.searchParams.delete(key);
    }
    return url.toString();
  };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const build = (format, title, url) => {
    const anchor = '<a href="' + esc(url) + '">' + esc(title) + '</a>';
    if (format === 'markdown') return { text: '[' + title + '](' + url + ')' };
    if (format === 'rich') return { text: title + '\n' + url, html: anchor, note: 'Pastes as a clickable link: ' + title };
    if (format === 'html') return { text: anchor };
    if (format === 'text') return { text: title + '\n' + url };
    return { text: url };
  };

  const out = document.getElementById('out');
  const strip = document.getElementById('strip');
  const copy = document.getElementById('copy');
  const tabs = [...document.querySelectorAll('.tabs button')];
  let format = 'markdown';

  const current = () => build(format, page.title, strip.checked ? clean(page.url) : page.url);
  const render = () => {
    const link = current();
    out.textContent = link.note ? link.note + '\n\nPlain-text fallback:\n' + link.text : link.text;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.f === format));
  };

  for (const tab of tabs) tab.addEventListener('click', () => { format = tab.dataset.f; render(); });
  strip.addEventListener('change', render);
  copy.addEventListener('click', async () => {
    const link = current();
    try {
      if (link.html && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/plain': new Blob([link.text], { type: 'text/plain' }),
          'text/html': new Blob([link.html], { type: 'text/html' }),
        })]);
      } else {
        await navigator.clipboard.writeText(link.text);
      }
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Copy failed';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1400);
  });
  render();
})();
