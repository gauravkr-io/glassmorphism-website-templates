#!/usr/bin/env node
/** Command line entry point. Needs Node 20 or newer and nothing else. */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline';
import { build, listStyles, SKILL, BACKDROPS, MATERIALS, NAV_SHAPES } from '../engine/build.mjs';
import { checkSite, checkStyle } from '../engine/check.mjs';
import { hexToRgb, paletteFrom } from '../engine/color.mjs';
import { iconNames, slug } from '../engine/html.mjs';
import { motifNames } from '../engine/art.mjs';
import { applyLayout, contentFor, layoutNames, layoutSite, listLayouts, purposes } from '../engine/layouts.mjs';
import { heroVariants } from '../engine/heroes.mjs';
import { floatLayouts, sectionTypes } from '../engine/sections.mjs';
import { galleryGuide } from '../engine/gallery.mjs';

const [command, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i += 1) {
  if (rest[i].startsWith('--')) { const next = rest[i + 1]; if (next && !next.startsWith('--')) { flags[rest[i].slice(2)] = next; i += 1; } else flags[rest[i].slice(2)] = true; } else args.push(rest[i]);
}
const root = () => resolve(args[0] ?? '.');
const readSite = (dir) => JSON.parse(readFileSync(join(dir, 'site.json'), 'utf8'));
const HELP = `glasscraft <command>

Start here
  start                              answer a few questions and get a site
  gallery                            see all ${layoutNames().length} layouts in your browser

Make a site
  new <folder> --layout reef         start from a layout and its demo content
      --for shop|portfolio|business  use content for that purpose instead
      --brand "#hex" --name "Name"   set your colour and name
  layout <folder> <name>             change the layout and keep your words

Work on it
  studio <folder> [--port 4400]      change the design live, then save
  dev <folder> [--port 4400]         rebuild every time you save a file
  check <folder>                     test contrast, links and markup
  build <folder> [--out folder]      write the finished site to dist

Look things up
  list                               layouts, styles, sections, icons and art
  palette "#hex" [--spread 45]       light and dark colours from one colour`;

function report({ errors, warnings }) {
  warnings.forEach((w) => console.log(`  note   ${w}`));
  errors.forEach((e) => console.log(`  error  ${e}`));
  console.log(errors.length ? `${errors.length} to fix` : 'All checks passed');
  return errors.length === 0;
}

const run = (dir) => { const p = args[0] && !args[0].startsWith('/') ? args[0] : dir; return /\s/.test(p) ? `"${p}"` : p; };
const self = process.argv[1].endsWith('.mjs') ? `node ${process.argv[1].startsWith(process.cwd() + sep) ? process.argv[1].slice(process.cwd().length + 1) : process.argv[1]}` : 'glasscraft';

/** Writes site.json, keeping the previous version beside it. */
function saveSite(dir, site) {
  const file = join(dir, 'site.json');
  if (existsSync(file)) copyFileSync(file, join(dir, 'site.backup.json'));
  writeFileSync(file, `${JSON.stringify(site, null, 2)}\n`);
}

function createSite(dir, { layout, purpose, style, brand, name, email, theme, navOpacity }) {
  if (existsSync(dir) && readdirSync(dir).length) throw new Error(`${dir} is not empty. Choose a new folder name`);
  if (brand) hexToRgb(brand);
  layoutSite(layout);
  const from = contentFor(layout, purpose);
  let site = applyLayout(layoutSite(from), layout);
  if (style) { site.design = { style }; delete site.nav.shape; }
  if (brand) site.design = { ...site.design, brand };
  if (email) site = JSON.parse(JSON.stringify(site).replace(/[a-z]+@example\.com/g, () => email));
  if (name) { site.pages[0].title = site.pages[0].title.replace(site.name, () => name); if (site.pages[0].sections[0].person) site.pages[0].sections[0].person.name = name; site.name = name; }
  if (theme) site.theme = theme;
  if (navOpacity != null) site.nav.opacity = { top: navOpacity, scrolled: Math.max(navOpacity, 0.6) };
  mkdirSync(dir, { recursive: true });
  cpSync(join(SKILL, 'presets', from), dir, { recursive: true, filter: (f) => !/(layout\.json|preview\.webp)$/.test(f) });
  mkdirSync(join(dir, 'assets'), { recursive: true });
  writeFileSync(join(dir, 'site.json'), `${JSON.stringify(site, null, 2)}\n`);
  writeFileSync(join(dir, '.gitignore'), 'dist/\n.studio/\nsite.backup.json\n');
  try { build(dir); } catch (error) { rmSync(dir, { recursive: true, force: true }); throw error; }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf', '.mp4': 'video/mp4' };

/** Serves a folder to this computer only. `actions` handles posted requests. */
function serveFolder(out, actions = {}) {
  const port = Number(flags.port ?? 4400);
  const server = createServer((req, res) => {
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    if (req.method === 'POST') {
      // Other websites must not be able to reach these, so the page has to be ours.
      const ours = [`http://localhost:${port}`, `http://127.0.0.1:${port}`].includes(req.headers.origin) && /^application\/json/.test(req.headers['content-type'] ?? '');
      if (!actions[path] || !ours) { res.writeHead(403).end(); return; }
      let body = '';
      req.on('data', (part) => { body += part; if (body.length > 1e5) req.destroy(); });
      req.on('end', () => { try { actions[path](JSON.parse(body)); res.writeHead(204).end(); } catch (e) { console.error(e.message); res.writeHead(400).end(); } });
      return;
    }
    let file = resolve(out, `.${path}`);
    if (file !== out && !file.startsWith(out + sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;
    const found = existsSync(file);
    if (!found) file = join(out, '404.html');
    if (!existsSync(file)) { res.writeHead(500).end('The build failed. See the terminal.'); return; }
    res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Add --port ${port + 1}` : e.message); process.exit(1); });
  server.listen(port, '127.0.0.1', () => console.log(`\n  Open http://localhost:${port}\n  Press Ctrl C to stop\n`));
}

function serve(dir, options) {
  const out = join(dir, options.studio ? '.studio' : 'dist');
  let layout;
  const rebuild = () => { const r = build(dir, { ...options, out, layout }); console.log(`Built ${r.pages} pages`); };
  const attempt = () => { try { rebuild(); } catch (e) { console.error(`Build failed. ${e.message}`); } };
  attempt();
  let timer;
  watch(dir, { recursive: true }, (_, file) => {
    if (!file || /^(dist|\.studio|\.git|node_modules|site\.backup\.json)/.test(file)) return;
    clearTimeout(timer); timer = setTimeout(attempt, 120);
  });
  serveFolder(out, options.studio ? {
    '/__studio/layout': (body) => { layoutSite(body.layout); layout = body.layout; rebuild(); },
    '/__studio/save': ({ design, nav }) => {
      const before = readFileSync(join(dir, 'site.json'), 'utf8');
      let site = JSON.parse(before);
      if (layout) site = applyLayout(site, layout);
      site.design = design;
      site.nav = { ...site.nav, shape: nav.shape, opacity: nav.opacity };
      saveSite(dir, site);
      const kept = layout; layout = undefined;
      try { rebuild(); build(dir); console.log('Saved to site.json'); } catch (e) { writeFileSync(join(dir, 'site.json'), before); layout = kept; rebuild(); throw e; }
    }
  } : {});
}

/** Reads answers one line at a time, so it also works with piped input. */
async function wizard() {
  const lines = createInterface({ input: process.stdin });
  const answers = lines[Symbol.asyncIterator]();
  const ask = async (question, fallback, accept = (v) => v) => {
    for (;;) {
      process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ''}: `);
      const { value, done } = await answers.next();
      if (done && !fallback) throw new Error('\nStopped before all the questions were answered');
      const answer = accept((value ?? '').trim() || fallback || '');
      if (!process.stdin.isTTY) console.log();
      if (answer !== undefined && answer !== '') return answer;
      if (done) throw new Error('That answer did not work');
      console.log('  Please try that again.');
    }
  };
  const number = (max) => (v) => { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= max ? n : undefined; };

  console.log('\n  Glasscraft. Seven short questions. Press Enter to accept the answer in brackets.\n');
  const name = await ask('1. What is the site called');
  console.log('\n   1 Shop    2 Portfolio or CV    3 Business, service or event');
  const purpose = purposes[await ask('2. What is it for', '3', number(3)) - 1];
  const all = listLayouts();
  const sorted = [...all.filter((l) => l.kind === purpose), ...all.filter((l) => l.kind !== purpose)];
  console.log('');
  sorted.forEach((l, i) => console.log(`   ${String(i + 1).padStart(2)} ${l.label.padEnd(11)} ${l.about}`));
  console.log('\n   Any layout works for any purpose. The first ones were drawn for yours.');
  const layout = sorted[await ask('3. Which layout', '1', number(sorted.length)) - 1].name;
  const brand = await ask('4. Your brand colour, such as #0a84ff, or "none"', 'none', (v) => (v === 'none' || /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : undefined));
  const theme = await ask('5. First visit theme: auto, light or dark', 'auto', (v) => (['auto', 'light', 'dark'].includes(v) ? v : undefined));
  const nav = await ask('6. Navigation glass, 0 is clear and 100 is solid', '30', (v) => (/^\d+$/.test(v) && Number(v) <= 100 ? v : undefined));
  const email = await ask('7. Email address for messages', 'hello@example.com', (v) => (/^[^\s@"'<>\\]+@[^\s@"'<>\\]+\.[^\s@"'<>\\]+$/.test(v) ? v : undefined));
  lines.close();

  const folder = join('sites', slug(name) || 'my-site');
  createSite(resolve(folder), { layout, purpose, name, email, theme, navOpacity: Number(nav) / 100, brand: brand === 'none' ? undefined : `#${brand.replace('#', '')}` });
  console.log(`\n  Your site is ready in ${folder}\n\n  Change the look:   ${self} studio ${folder}\n  Change the words:  open ${folder}/site.json\n  Finish:            ${self} check ${folder}\n`);
}

const COMMANDS = {
  start: wizard,
  new() {
    if (!args[0]) throw new Error('Give the new site a folder name, for example: new sites/my-site');
    const dir = root();
    createSite(dir, { layout: flags.layout ?? flags.preset ?? 'portfolio', purpose: flags.for, style: flags.style, brand: flags.brand, name: flags.name });
    console.log(`Created ${dir}\n\n  See it:            ${self} studio ${run(dir)}\n  Change the words:  open site.json in that folder`);
  },
  layout() {
    if (!args[1]) throw new Error(`Say which layout, for example: layout sites/my-site reef\nChoose from: ${layoutNames().join(', ')}`);
    const dir = root();
    const before = readSite(dir);
    const next = applyLayout(before, args[1]);
    if (flags.keep === 'colours' && before.design?.brand) next.design = { ...next.design, brand: before.design.brand };
    saveSite(dir, next);
    build(dir);
    console.log(`Now wearing "${args[1]}". The previous version is in site.backup.json`);
  },
  build() { const r = build(root(), flags.out ? { out: resolve(flags.out) } : {}); console.log(`Built ${r.pages} pages into ${r.out}`); },
  dev() { serve(root(), {}); },
  studio() { serve(root(), { studio: true }); },
  gallery() {
    const out = flags.out ? resolve(flags.out) : join(tmpdir(), 'glasscraft-gallery');
    console.log('Building every layout. This takes a few seconds.');
    galleryGuide(out, { url: flags.url, repo: flags.repo, social: flags.social });
    if (!flags.out) serveFolder(out);
  },
  check() { if (!report(checkSite(build(root())))) process.exitCode = 1; },
  palette() { const p = paletteFrom(args[0] ?? '', { spread: Number(flags.spread ?? 45) }); const errors = checkStyle({ ...p, glassAlpha: { light: 0.5, dark: 0.45 } }); console.log(JSON.stringify(p, null, 2)); if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; } },
  list() {
    console.log('Layouts');
    listLayouts().forEach((l) => console.log(`  ${l.name.padEnd(10)} ${l.kind.padEnd(10)} ${l.about}`));
    console.log('\nStyles');
    listStyles().forEach((s) => console.log(`  ${s.name.padEnd(10)} ${s.blurb}`));
    const row = (title, items) => console.log(`\n${title}\n  ${items.join(', ')}`);
    row('Materials', MATERIALS); row('Backdrops', BACKDROPS); row('Navigation', NAV_SHAPES); row('Hero variants', heroVariants); row('Floating layouts', floatLayouts); row('Sections', sectionTypes); row('Art', motifNames); row('Icons', iconNames);
  },
  icons() { console.log(iconNames.join('\n')); }
};

try {
  if (!COMMANDS[command]) { console.log(HELP); if (command && command !== 'help' && command !== '--help') process.exitCode = 1; } else await COMMANDS[command]();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
