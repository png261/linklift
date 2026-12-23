import { describe, expect, test } from 'bun:test';
import { buildLink, cleanUrl } from './formats';

describe('cleanUrl', () => {
  test('removes tracking parameters and keeps the rest', () => {
    expect(cleanUrl('https://a.com/p?id=7&utm_source=x&fbclid=abc#top')).toBe('https://a.com/p?id=7#top');
  });
  test('leaves clean URLs byte-for-byte unchanged', () => {
    expect(cleanUrl('https://a.com/p?q=a b')).toBe('https://a.com/p?q=a b');
  });
  test('ignores non-web URLs', () => {
    expect(cleanUrl('chrome://extensions/?utm_source=x')).toBe('chrome://extensions/?utm_source=x');
    expect(cleanUrl('not a url')).toBe('not a url');
  });
});

describe('buildLink', () => {
  const page = { title: '  A [tricky]  <title> ', url: 'https://a.com/wiki/X_(y)?a=1&b="2"' };
  test('markdown escapes brackets and parentheses', () => {
    expect(buildLink('markdown', page).text).toBe('[A \\[tricky\\] <title>](https://a.com/wiki/X_%28y%29?a=1&b="2")');
  });
  test('html escapes special characters', () => {
    expect(buildLink('html', page).text).toBe(
      '<a href="https://a.com/wiki/X_(y)?a=1&amp;b=&quot;2&quot;">A [tricky] &lt;title&gt;</a>',
    );
  });
  test('rich has both plain and html parts', () => {
    const out = buildLink('rich', page);
    expect(out.text).toBe('A [tricky] <title>\nhttps://a.com/wiki/X_(y)?a=1&b="2"');
    expect(out.html).toStartWith('<a href=');
  });
  test('falls back to the URL when the title is empty', () => {
    expect(buildLink('markdown', { title: ' ', url: 'https://a.com/' }).text).toBe('[https://a.com/](https://a.com/)');
  });
  test('url only', () => {
    expect(buildLink('url', page).text).toBe(page.url);
  });
});
