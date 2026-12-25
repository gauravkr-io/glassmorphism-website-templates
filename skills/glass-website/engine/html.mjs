import { readFileSync } from 'node:fs';

const ICONS = JSON.parse(readFileSync(new URL('../assets/icons.json', import.meta.url), 'utf8'));
export const iconNames = Object.keys(ICONS);

export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function icon(name, cls = '') {
  if (!ICONS[name]) throw new Error(`Unknown icon "${name}". Run "glasscraft icons" for the list, or use { "src": "assets/your-logo.svg" }.`);
  return `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

/** Only web, mail, phone, page and anchor links are allowed through. */
export function href(link = '#') {
  if (/^(https?:|mailto:|tel:|#)/i.test(link)) return esc(link);
  if (/^[a-z][a-z0-9+.-]*:/i.test(link)) throw new Error(`Link "${link}" uses a scheme that is not allowed`);
  if (/^(assets|files)\//.test(link)) return esc(link);
  const [path, hash] = link.replace(/^\//, '').split('#');
  return esc(`${path ? `${path.replace(/\.html$/, '')}.html` : 'index.html'}${hash ? `#${hash}` : ''}`);
}

export const linkAttrs = (link) => `href="${href(link)}"${/^https?:/i.test(link ?? '') ? ' target="_blank" rel="noopener"' : ''}`;

/** Inline marks for copy fields: **bold**, *emphasis*, `code` and [text](link). */
export function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, to) => `<a ${linkAttrs(to.replace(/&amp;/g, '&'))}>${label}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

export const plain = (text) => String(text ?? '').replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
export const slug = (text) => plain(text).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

/** A small Markdown reader for long-form pages. */
export function markdown(source) {
  const out = [];
  const lines = source.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (line.startsWith('```')) {
      const code = [];
      for (i += 1; i < lines.length && !lines[i].startsWith('```'); i += 1) code.push(lines[i]);
      i += 1;
      out.push(`<pre tabindex="0"><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{2,4}) (.+)/);
    if (heading) { out.push(`<h${heading[1].length} id="${slug(heading[2])}">${inline(heading[2])}</h${heading[1].length}>`); i += 1; continue; }
    const image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) { out.push(`<img src="${esc(image[2])}" alt="${esc(image[1])}" loading="lazy">`); i += 1; continue; }
    const list = line.match(/^(?:([-*])|\d+\.) /);
    if (list) {
      const items = [];
      for (; i < lines.length && /^(?:[-*]|\d+\.) /.test(lines[i]); i += 1) items.push(`<li>${inline(lines[i].replace(/^(?:[-*]|\d+\.) /, ''))}</li>`);
      out.push(list[1] ? `<ul>${items.join('')}</ul>` : `<ol>${items.join('')}</ol>`);
      continue;
    }
    if (line.startsWith('> ')) {
      const quote = [];
      for (; i < lines.length && lines[i].startsWith('>'); i += 1) quote.push(lines[i].replace(/^> ?/, ''));
      out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`);
      continue;
    }
    const para = [];
    for (; i < lines.length && lines[i].trim() && !/^(#{2,4} |```|> |[-*] |\d+\. )/.test(lines[i]); i += 1) para.push(lines[i]);
    if (!para.length) { para.push(line); i += 1; }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}
