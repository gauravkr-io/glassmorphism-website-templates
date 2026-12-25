/**
 * A layout is a look and a page composition. A site is words and pictures. They
 * are kept apart here so that either one can be changed without the other.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRESETS = join(dirname(fileURLToPath(import.meta.url)), '../presets');
const ORDER = ['portfolio', 'product', 'shop', 'event', 'retreat', 'atelier', 'stillness', 'reef', 'crystal', 'workspace', 'console', 'strata', 'monolith', 'runway', 'gadget', 'cafe', 'resume', 'gallery', 'agency', 'clinic', 'dune', 'vellum', 'slab'];
const read = (name, file) => JSON.parse(readFileSync(join(PRESETS, name, file), 'utf8'));

export const layoutNames = () => {
  const found = readdirSync(PRESETS).filter((d) => existsSync(join(PRESETS, d, 'layout.json')));
  return [...ORDER.filter((n) => found.includes(n)), ...found.filter((n) => !ORDER.includes(n)).sort()];
};
export const listLayouts = () => layoutNames().map((name) => ({ name, ...read(name, 'layout.json') }));
export const layoutSite = (name) => {
  if (!layoutNames().includes(name)) throw new Error(`Layout "${name}" is not known. Choose from: ${layoutNames().join(', ')}`);
  return read(name, 'site.json');
};

/** The demo whose words suit a purpose, when a layout was drawn for another one. */
const CONTENT_FOR = { shop: 'shop', portfolio: 'portfolio', business: 'atelier' };
export const purposes = Object.keys(CONTENT_FOR);
export function contentFor(layout, purpose) {
  if (!purpose) return layout;
  if (!CONTENT_FOR[purpose]) throw new Error(`Purpose "${purpose}" is not known. Choose from: ${purposes.join(', ')}`);
  return listLayouts().find((l) => l.name === layout)?.kind === purpose ? layout : CONTENT_FOR[purpose];
}

/** Returns the site wearing another layout. Its words, pages and links stay. */
export function applyLayout(site, name) {
  const look = layoutSite(name);
  const next = structuredClone(site);
  next.design = look.design;
  next.theme = look.theme;
  next.nav = { ...next.nav, shape: look.nav.shape, opacity: look.nav.opacity };
  const hero = next.pages[0].sections.find((s) => s.type === 'hero');
  if (!hero) throw new Error('The home page has no hero section, so it cannot take a layout');
  hero.variant = read(name, 'layout.json').hero;
  return next;
}
