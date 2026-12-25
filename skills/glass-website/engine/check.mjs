/** Static checks on the config, the colours and the built pages. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { styleContrast } from './contrast.mjs';

export function checkStyle(style) {
  const worst = new Map();
  for (const r of styleContrast(style)) {
    if (r.ratio >= r.needed) continue;
    const key = `${r.theme} theme: "${r.token}" on "${r.on}"`;
    if (!worst.has(key) || worst.get(key).ratio > r.ratio) worst.set(key, r);
  }
  return [...worst].map(([key, r]) => `${key} is ${r.ratio.toFixed(2)}:1 and needs ${r.needed}:1`);
}

const attrs = (html, name) => [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => m[1].replace(/&amp;/g, '&'));

export function checkSite({ out, site, style, nav }) {
  const errors = checkStyle(style);
  const warnings = [];
  const pages = [...new Set([...site.pages.map((p) => `${p.path}.html`), '404.html'])];
  const html = Object.fromEntries(pages.map((f) => [f, readFileSync(join(out, f), 'utf8')]));
  const ids = Object.fromEntries(pages.map((f) => [f, attrs(html[f], 'id')]));

  for (const page of pages) {
    const seen = new Set();
    for (const id of ids[page]) { if (seen.has(id)) errors.push(`${page}: the id "${id}" is used twice`); seen.add(id); }
    const h1 = (html[page].match(/<h1[ >]/g) ?? []).length;
    if (h1 !== 1) errors.push(`${page}: has ${h1} main headings and needs exactly one`);
    for (const link of attrs(html[page], 'href')) {
      if (/^(https?:|mailto:|tel:|\/)/.test(link)) continue;
      const [file, hash] = link.split('?')[0].split('#');
      const target = file || page;
      if (!existsSync(join(out, target))) errors.push(`${page}: link to "${link}" has no page`);
      else if (hash && html[target] && !ids[target].includes(hash)) errors.push(`${page}: link to "${link}" has no matching section id`);
    }
    for (const src of attrs(html[page], 'src')) if (!/^(https?:|data:)/.test(src) && !existsSync(join(out, src.split('?')[0]))) errors.push(`${page}: the file "${src}" is missing`);
    if (/lorem ipsum/i.test(html[page])) errors.push(`${page}: still has placeholder text`);
  }
  for (const page of site.pages) {
    const d = page.description ?? site.description;
    if (d.length > 165) warnings.push(`${page.path}: the description is ${d.length} characters and search results cut it near 160`);
  }
  if (!site.url) warnings.push('No "url" is set, so there is no sitemap or canonical link yet');
  if (nav.items.length > 6) warnings.push(`The navigation has ${nav.items.length} items. Five or fewer reads better on glass`);
  if (nav.opacity.scrolled < 0.45) warnings.push(`nav.opacity.scrolled is ${nav.opacity.scrolled}. Below 0.45, dark pictures passing under the navigation can make its labels hard to read`);
  if (nav.shape === 'dock' && nav.items.length > 5) errors.push('A dock navigation fits five items at most');
  if (site.pages.some((p) => p.sections.some((s) => s.type === 'contact' && s.form !== false && !s.form?.mailto && !s.form?.action))) warnings.push('A contact form has no "mailto" or "action", so it cannot send anything');
  if (site.products.length && !site.checkout) warnings.push('Products are listed but "checkout" is not set');
  return { errors, warnings };
}
