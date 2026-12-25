/** Reads site.json and writes a complete static site. No dependencies. */
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, href, icon, inline, linkAttrs, plain } from './html.mjs';
import { applyLayout, listLayouts } from './layouts.mjs';
import { renderSection } from './sections.mjs';
import { scene as drawnScene, sceneNames } from './scenes.mjs';
import { fontFaces, FONTS, resolveStyle, themeCss } from './theme.mjs';

const ENGINE = dirname(fileURLToPath(import.meta.url));
export const SKILL = resolve(ENGINE, '..');
export const MATERIALS = ['frosted', 'clear', 'liquid', 'iridescent', 'grain', 'smoked', 'reeded', 'stained', 'crystal', 'acrylic'];
export const BACKDROPS = ['sky', 'aurora', 'prism', 'ember', 'lagoon', 'noir', 'bloom', 'columns', 'ribbon', 'lake', 'reef', 'softbox', 'daylight', 'objects', 'plinth', 'plume', 'beam'];
export const NAV_SHAPES = ['pill', 'bar', 'islands', 'dock', 'rail', 'window', 'inset'];
export const CONTROLS = ['theme', 'navOpacity', 'glassOpacity', 'motion'];

const TEXT = {
  skip: 'Skip to content', menu: 'Menu', close: 'Close', search: 'Search', searchHint: 'Search this site', noResults: 'Nothing matches that. Try a shorter word.',
  appearance: 'Appearance', theme: 'Theme', light: 'Light', dark: 'Dark', auto: 'Auto', navOpacity: 'Navigation opacity', glassOpacity: 'Glass opacity', motion: 'Motion', reset: 'Reset to default',
  toLight: 'Switch to light theme', toDark: 'Switch to dark theme', filter: 'Filter', all: 'All', add: 'Add', added: 'added to your basket', cart: 'Basket', cartEmpty: 'Your basket is empty.', total: 'Total', checkout: 'Check out', order: 'Order', more: 'Add one more', fewer: 'Remove one',
  billing: 'Billing period', monthly: 'Monthly', yearly: 'Yearly', choose: 'Choose one', optional: 'optional', send: 'Send', required: 'Please fill this in.', invalid: 'Please check this value.', days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds',
  previous: 'Prev', notFound: 'That page is not here', notFoundText: 'The link may be old or mistyped.', home: 'Back to the home page'
};

export const listStyles = () => readdirSync(join(SKILL, 'styles')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(SKILL, 'styles', f), 'utf8')));

function oneOf(value, allowed, what) {
  if (!allowed.includes(value)) throw new Error(`${what} "${value}" is not known. Choose from: ${allowed.join(', ')}`);
  return value;
}

/** Fills defaults and checks values, so the rest of the build can trust them. */
export function loadSite(root, layout) {
  const file = join(root, 'site.json');
  if (!existsSync(file)) throw new Error(`No site.json in ${root}`);
  let site = JSON.parse(readFileSync(file, 'utf8'));
  if (layout) site = applyLayout(site, layout);
  for (const key of ['name', 'description', 'pages']) if (!site[key]) throw new Error(`site.json needs "${key}"`);
  site.design ??= {};
  const styleName = site.design.style ?? 'sky';
  const local = join(root, 'styles', `${styleName}.json`);
  const base = existsSync(local) ? JSON.parse(readFileSync(local, 'utf8')) : listStyles().find((s) => s.name === styleName);
  if (!base) throw new Error(`Style "${styleName}" is not known. Choose from: ${listStyles().map((s) => s.name).join(', ')}`);
  const style = resolveStyle(base, site.design);
  oneOf(style.material, MATERIALS, 'Material');
  oneOf(style.backdrop, BACKDROPS, 'Backdrop');

  const nav = { items: [], search: true, ...site.nav };
  nav.shape = oneOf(nav.shape ?? base.nav, NAV_SHAPES, 'Navigation shape');
  const given = typeof nav.opacity === 'number' ? { top: nav.opacity, scrolled: nav.opacity } : nav.opacity;
  nav.opacity = { top: 0.3, scrolled: 0.62, ...given };
  for (const [when, value] of Object.entries(nav.opacity)) if (!(value >= 0 && value <= 1)) throw new Error(`nav.opacity.${when} must be between 0 and 1`);

  site.controls ??= CONTROLS;
  site.controls.forEach((c) => oneOf(c, CONTROLS, 'Control'));
  site.theme = oneOf(site.theme ?? 'auto', ['auto', 'light', 'dark'], 'Theme');
  site.lang ??= 'en';
  site.currency ??= 'USD';
  site.products ??= [];
  const paths = site.pages.map((p) => p.path);
  if (paths[0] !== 'index') throw new Error('The first page must have the path "index"');
  paths.forEach((p, i) => { if (!/^[a-z0-9-]+$/.test(p)) throw new Error(`Page path "${p}" may only use a-z, 0-9 and hyphens`); if (paths.indexOf(p) !== i) throw new Error(`Page path "${p}" is used twice`); });
  return { site, style, nav, text: { ...TEXT, ...site.text } };
}

function searchIndex(site) {
  const rows = [];
  for (const page of site.pages) {
    const to = `${page.path}.html`;
    rows.push({ t: plain(page.title), d: plain(page.description ?? site.description), u: to });
    for (const s of page.sections) {
      if (s.title && s.id) rows.push({ t: plain(s.title), d: plain(s.text ?? page.title), u: `${to}#${s.id}` });
      if (['collection', 'cards', 'bento', 'timeline', 'faq'].includes(s.type)) for (const i of s.items) rows.push({ t: plain(i.title ?? i.q), d: plain(i.text ?? i.meta ?? i.a ?? ''), u: i.to && !/^https?:/.test(i.to) ? href(i.to).replace(/&amp;/g, '&') : `${to}${s.id ? `#${s.id}` : ''}` });
      if (s.type === 'products' && !s.items) for (const p of site.products) rows.push({ t: p.name, d: plain(p.text), u: `${to}${s.id ? `#${s.id}` : ''}` });
    }
  }
  return rows.filter((row, i) => rows.findIndex((r) => r.t === row.t && r.u === row.u) === i);
}

function brand(site) {
  const logo = site.logo?.src ? `<img src="${esc(site.logo.src)}" alt="">` : site.logo?.icon ? icon(site.logo.icon) : '';
  return `<a class="nav__brand" href="index.html">${logo}<span>${esc(site.name)}</span></a>`;
}

function navLinks(nav, page) {
  return `<ul>${nav.items.map((i) => `<li><a class="nav__link" ${linkAttrs(i.to)}${href(i.to) === `${page.path}.html` ? ' aria-current="page"' : ''}>${icon(i.icon ?? 'circle-help')}${esc(i.label)}</a></li>`).join('')}</ul>`;
}

const iconButton = (name, label, attrs, extra = '') => `<button class="ibtn" type="button" aria-label="${esc(label)}" ${attrs}>${icon(name)}${extra}</button>`;

function chrome({ site, nav, text }, page) {
  const has = (c) => site.controls.includes(c);
  const panel = site.controls.some((c) => c !== 'theme');
  const shop = site.products.length > 0;
  const action = nav.action ? `<a class="btn btn--fill btn--sm" ${linkAttrs(nav.action.to)}>${esc(nav.action.label)}</a>` : '';
  const header = `<header class="nav"><div class="nav__in">${brand(site)}${nav.items.length ? `<nav class="nav__links" aria-label="Main">${navLinks(nav, page)}</nav>` : ''}<div class="nav__acts">${action}${nav.search ? iconButton('search', text.search, 'data-open="search"') : ''}${shop ? iconButton('shopping-bag', text.cart, 'data-open="cart"', '<span class="ibtn__n" data-cart-count hidden></span>') : ''}${has('theme') ? `<button class="ibtn" type="button" data-theme-toggle aria-label="${esc(text.toDark)}">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button>` : ''}${panel ? iconButton('sliders-horizontal', text.appearance, 'data-open="panel"') : ''}${nav.items.length ? `<button class="ibtn nav__menu" type="button" aria-label="${esc(text.menu)}" data-open="menu">${icon('menu')}</button>` : ''}</div></div></header>`;

  const sheetHead = (title) => `<div class="sheet__head"><h2>${esc(title)}</h2>${iconButton('x', text.close, 'data-close')}</div>`;
  const range = (key, label) => `<label class="range"><span>${esc(label)}<output></output></span><input type="range" min="0" max="100" data-look="${key}"></label>`;
  const dialogs = [
    nav.items.length && `<dialog class="sheet menu" id="gc-menu" aria-label="${esc(text.menu)}">${sheetHead(text.menu)}${navLinks(nav, page)}${nav.action ? `<a class="btn btn--fill" ${linkAttrs(nav.action.to)}>${esc(nav.action.label)}</a>` : ''}</dialog>`,
    nav.search && `<dialog class="sheet search" id="gc-search" aria-label="${esc(text.search)}"><div class="search__box">${icon('search', 'icon')}<input type="search" aria-label="${esc(text.searchHint)}" placeholder="${esc(text.searchHint)}">${iconButton('x', text.close, 'data-close')}</div><div class="search__list"></div></dialog>`,
    panel && `<dialog class="sheet panel" id="gc-panel" aria-label="${esc(text.appearance)}">${sheetHead(text.appearance)}<div class="panel__body">${has('theme') ? `<div class="seg" role="group" aria-label="${esc(text.theme)}">${['light', 'dark', 'auto'].map((m) => `<button type="button" data-mode="${m}">${esc(text[m])}</button>`).join('')}</div>` : ''}${has('navOpacity') ? range('nav', text.navOpacity) : ''}${has('glassOpacity') ? range('glass', text.glassOpacity) : ''}${has('motion') ? `<label class="switch">${esc(text.motion)}<input type="checkbox" role="switch" data-look="motion" checked></label>` : ''}<button class="btn btn--glass btn--sm" type="button" data-look-reset>${esc(text.reset)}</button></div></dialog>`,
    shop && `<dialog class="sheet cart" id="gc-cart" aria-label="${esc(text.cart)}">${sheetHead(text.cart)}<ul class="cart__list"></ul><div class="cart__foot"><p class="cart__sum"><span>${esc(text.total)}</span><span data-cart-total></span></p><button class="btn btn--fill btn--block" type="button" data-checkout>${esc(text.checkout)}</button></div></dialog>`,
    page.sections.some((s) => s.type === 'gallery') && `<dialog class="sheet lightbox" id="gc-lightbox" aria-label="Image">${sheetHead(' ')}<div class="lightbox__stage"></div></dialog>`
  ].filter(Boolean).join('\n');
  return { header, dialogs };
}

function footer(site) {
  const f = site.footer ?? {};
  return `<footer class="foot"><div class="wrap"><div class="foot__in glass"><div class="foot__top"><div>${brand(site)}<p class="soft" style="margin-top:.8rem;max-width:26rem">${inline(f.text ?? site.description)}</p></div>${(f.groups ?? []).map((g) => `<div><h2>${esc(g.title)}</h2><ul class="foot__list">${g.links.map((l) => `<li><a ${linkAttrs(l.to)}>${esc(l.label)}</a></li>`).join('')}</ul></div>`).join('')}</div><div class="foot__end"><span>&copy; ${new Date().getFullYear()} ${esc(f.owner ?? site.name)}</span>${f.note ? `<span>${inline(f.note)}</span>` : ''}</div></div></div></footer>`;
}

const REFRACT = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="gc-refract" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="1" seed="4" result="n"/><feGaussianBlur in="n" stdDeviation="3" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="70" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';

function document_(ctx, page, assets) {
  const { site, style, nav, text } = ctx;
  const title = page.path === 'index' ? `${plain(page.title)}` : `${plain(page.title)} | ${site.name}`;
  const description = plain(page.description ?? site.description);
  const url = site.url ? `${site.url.replace(/\/$/, '')}/${page.path === 'index' ? '' : page.path}` : '';
  const { header, dialogs } = chrome(ctx, page);
  const key = `gc:${site.name}:`;
  const shareImage = page.image ?? site.image;
  const early = `(function(r){r.classList.add('js');var l={};try{l=JSON.parse(localStorage.getItem(${JSON.stringify(`${key}look`)}))||{}}catch(e){}var m=l.theme||${JSON.stringify(site.theme)};r.dataset.theme=m==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;if(l.motion===false)r.dataset.motion='off'})(document.documentElement)`;
  const products = Object.fromEntries(site.products.map((p) => [p.id, { name: p.name, price: p.price }]));
  const keep = ['toLight', 'toDark', 'noResults', 'added', 'cartEmpty', 'order', 'more', 'fewer', 'required', 'invalid'];
  const data = { key, theme: site.theme, currency: site.currency, checkout: site.checkout ?? '', products, index: nav.search ? assets.index : [], text: Object.fromEntries(keep.map((k) => [k, text[k]])) };
  const image = typeof site.design.backdrop === 'object' ? site.design.backdrop : null;
  const scene = image ? `<img class="scene__img" src="${esc(image.image)}" alt=""><i class="scene__veil" style="--veil:${Number(image.veil ?? 0.6)}"></i>` : `${'<i></i>'.repeat(5)}${(assets.studio ? sceneNames : [style.backdrop]).map(drawnScene).join('')}`;
  const backdrop = image ? 'image' : style.backdrop;
  return `<!doctype html>
<html lang="${esc(site.lang)}" data-theme="${site.theme === 'dark' ? 'dark' : 'light'}" data-style="${assets.studio ? 'mine' : esc(style.name)}" data-material="${style.material}" data-backdrop="${backdrop}" data-nav="${nav.shape}"${style.fonts.display === 'newsreader' ? ' data-italic' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
${url ? `<link rel="canonical" href="${esc(url)}"><meta property="og:url" content="${esc(url)}">` : ''}${shareImage && site.url ? `<meta property="og:image" content="${esc(new URL(shareImage, `${site.url.replace(/\/$/, '')}/`).href)}"><meta name="twitter:card" content="summary_large_image">` : ''}${assets.noindex ? '<meta name="robots" content="noindex">' : ''}${page.schema ? `<script type="application/ld+json">${JSON.stringify(page.schema).replace(/</g, '\\u003c')}</script>` : ''}
<meta name="theme-color" media="(prefers-color-scheme: light)" content="${style.light.bg}">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${style.dark.bg}">
<link rel="icon" href="${esc(site.favicon ?? 'assets/gc/favicon.svg')}">
<script>${early}</script>
<link rel="stylesheet" href="assets/gc/site.css?v=${assets.hash}">
</head>
<body>
<a class="skip" href="#main">${esc(text.skip)}</a>
<div class="scene" aria-hidden="true">${scene}</div>
${header}
<main id="main">
${page.sections.map((s, i) => { try { return renderSection(s, { ...ctx, page }); } catch (e) { throw new Error(`Page "${page.path}", section ${i + 1} (${s.type}): ${e.message}`); } }).join('\n')}
</main>
${footer(site)}
${dialogs}
<div class="toast" role="status"></div>
${style.material === 'liquid' || assets.studio ? REFRACT : ''}
<script type="application/json" id="gc-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="assets/gc/site.js?v=${assets.hash}" defer></script>
${assets.studio ? '<script src="assets/gc/studio.js" defer></script>' : ''}
</body>
</html>
`;
}

export function build(root, { out = join(root, 'dist'), studio = false, layout, noindex = false } = {}) {
  const loaded = loadSite(root, layout);
  const { site, style, nav } = loaded;
  const money = (value) => new Intl.NumberFormat(site.lang, { style: 'currency', currency: site.currency, minimumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value);
  const ctx = { ...loaded, root, money };

  const target = resolve(out);
  if (target === resolve(root) || resolve(root).startsWith(target + sep)) throw new Error('The output folder cannot contain the site source');
  // Only an earlier build may be replaced, never a folder of someone else's files.
  if (existsSync(target) && !existsSync(join(target, 'assets/gc')) && readdirSync(target).length) throw new Error(`${target} has files that Glasscraft did not make. Choose a new or empty output folder`);
  // Every file is listed before it is written, so the next build removes those and keeps anything the owner added.
  const list = join(target, 'assets/gc/files.txt');
  if (existsSync(list)) for (const file of readFileSync(list, 'utf8').split('\n').filter(Boolean)) if (resolve(target, file).startsWith(target + sep)) rmSync(join(target, file), { force: true });
  mkdirSync(join(target, 'assets/gc/fonts'), { recursive: true });
  writeFileSync(list, '');
  const record = (file) => appendFileSync(list, `${file}\n`);
  const put = (file, content) => { record(file); writeFileSync(join(target, file), content); };
  const pictures = join(root, 'assets');
  if (existsSync(pictures)) {
    readdirSync(pictures, { recursive: true }).filter((f) => !lstatSync(join(pictures, f)).isDirectory()).forEach((f) => record(join('assets', f)));
    cpSync(pictures, join(target, 'assets'), { recursive: true });
  }

  const read = (f) => readFileSync(join(ENGINE, f), 'utf8');
  const all = studio ? listStyles() : [];
  const fonts = [...new Set([style, ...all].flatMap((s) => [s.fonts.display, s.fonts.body]))];
  const css = [
    fontFaces(fonts, 'fonts/'), themeCss(style, { nav }),
    studio ? themeCss(style, { nav, scope: '[data-style="mine"]' }) : '',
    ...all.map((s) => themeCss(s, { nav, scope: `[data-style="${s.name}"]` })),
    ...['core', 'materials', 'backdrops', 'navigation', 'sections', 'heroes'].map((f) => read(`css/${f}.css`)),
    existsSync(join(root, 'custom.css')) ? readFileSync(join(root, 'custom.css'), 'utf8') : ''
  ].join('\n');
  const js = read('site.js');
  for (const file of fonts.flatMap((f) => FONTS[f].files)) put(`assets/gc/fonts/${file}.woff2`, readFileSync(join(SKILL, 'assets/fonts', `${file}.woff2`)));
  put('assets/gc/site.css', css);
  put('assets/gc/site.js', js);
  if (studio) {
    const presets = Object.fromEntries([['mine', { label: 'Yours', material: style.material, backdrop: style.backdrop, nav: nav.shape }], ...all.map((s) => [s.name, { label: s.label, material: s.material, backdrop: s.backdrop, nav: s.nav }])]);
    const hero = site.pages[0].sections[0].variant;
    const about = { layouts: listLayouts().map((l) => [l.name, l.label, l.hero]), current: layout ?? listLayouts().find((l) => l.hero === hero)?.name ?? '', design: site.design, italic: ['mine', ...all.map((s) => s.name)].filter((n) => (n === 'mine' ? style : all.find((s) => s.name === n)).fonts.display === 'newsreader') };
    put('assets/gc/studio.js', `(function(){'use strict';\n${read('color.mjs').replace(/^export /gm, '')}\nconst PRESETS=${JSON.stringify(presets)};const CHOICES=${JSON.stringify({ MATERIALS, BACKDROPS, NAV_SHAPES })};const NAV=${JSON.stringify(nav.opacity)};const ABOUT=${JSON.stringify(about)};\n${read('studio.js')}})();`);
  }
  if (!site.favicon) put('assets/gc/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="${style.light.fill}"/><text x="16" y="22.5" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="18" fill="${style.light.onFill}">${esc([...site.name][0].toUpperCase())}</text></svg>`);

  const assets = { hash: createHash('sha256').update(css + js).digest('hex').slice(0, 8), index: searchIndex(site), studio, noindex };
  for (const page of site.pages) put(`${page.path}.html`, document_(ctx, page, assets));
  put('404.html', document_(ctx, { path: '404', title: ctx.text.notFound, sections: [{ type: 'hero', variant: 'center', title: ctx.text.notFound, text: ctx.text.notFoundText, actions: [{ label: ctx.text.home, to: '/' }] }] }, assets).replace('<head>', `<head>\n<meta name="robots" content="noindex"><base href="${site.url ? esc(new URL(site.url).pathname.replace(/\/?$/, '/')) : '/'}">`));
  if (site.url) {
    const origin = site.url.replace(/\/$/, '');
    put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${site.pages.map((p) => `<url><loc>${esc(`${origin}/${p.path === 'index' ? '' : p.path}`)}</loc></url>`).join('')}</urlset>\n`);
    put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  }
  put('_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/assets/gc/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n');
  return { out: target, pages: site.pages.length, ...loaded };
}
