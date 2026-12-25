#!/usr/bin/env node
/** Command line entry point. Needs Node 20 or newer and nothing else. */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { build, listStyles, SKILL, BACKDROPS, MATERIALS, NAV_SHAPES } from '../engine/build.mjs';
import { checkSite, checkStyle } from '../engine/check.mjs';
import { paletteFrom } from '../engine/color.mjs';
import { iconNames } from '../engine/html.mjs';
import { motifNames } from '../engine/art.mjs';
import { floatLayouts, sectionTypes } from '../engine/sections.mjs';

const [command, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i += 1) {
  if (rest[i].startsWith('--')) { const next = rest[i + 1]; if (next && !next.startsWith('--')) { flags[rest[i].slice(2)] = next; i += 1; } else flags[rest[i].slice(2)] = true; } else args.push(rest[i]);
}
const presets = () => readdirSync(join(SKILL, 'presets')).filter((d) => existsSync(join(SKILL, 'presets', d, 'site.json')));
const root = () => resolve(args[0] ?? '.');
const HELP = `glasscraft <command>

  new <folder> [--preset name] [--style name] [--brand "#hex"]   start a site
  build [folder] [--out folder]      write the static site to dist
  dev [folder] [--port 4400]         build, serve and rebuild on save
  studio [folder] [--port 4400]      tune styles, glass and navigation live
  check [folder]                     build, then test contrast, links and markup
  palette "#hex" [--spread 45]       light and dark palette from one colour
  list                               styles, materials, sections, icons and art`;

function report({ errors, warnings }) {
  warnings.forEach((w) => console.log(`  note   ${w}`));
  errors.forEach((e) => console.log(`  error  ${e}`));
  console.log(errors.length ? `${errors.length} to fix` : 'All checks passed');
  return errors.length === 0;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf', '.mp4': 'video/mp4' };

function serve(dir, options) {
  const out = join(dir, options.studio ? '.studio' : 'dist');
  const run = () => { try { const r = build(dir, { ...options, out }); console.log(`Built ${r.pages} pages`); } catch (e) { console.error(`Build failed. ${e.message}`); } };
  run();
  let timer;
  watch(dir, { recursive: true }, (_, file) => {
    if (!file || /^(dist|\.studio|\.git|node_modules)/.test(file)) return;
    clearTimeout(timer); timer = setTimeout(run, 120);
  });
  const port = Number(flags.port ?? 4400);
  createServer((req, res) => {
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    let file = resolve(out, `.${path}`);
    if (file !== out && !file.startsWith(out + sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;
    const found = existsSync(file);
    if (!found) file = join(out, '404.html');
    if (!existsSync(file)) { res.writeHead(500).end('The build failed. See the terminal.'); return; }
    res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
}

const COMMANDS = {
  new() {
    if (!args[0]) throw new Error('Give the new site a folder name');
    const preset = flags.preset ?? 'portfolio';
    if (!presets().includes(preset)) throw new Error(`Preset "${preset}" is not known. Choose from: ${presets().join(', ')}`);
    const dir = root();
    if (existsSync(dir) && readdirSync(dir).length) throw new Error(`${dir} is not empty`);
    mkdirSync(dir, { recursive: true });
    cpSync(join(SKILL, 'presets', preset), dir, { recursive: true });
    const file = join(dir, 'site.json');
    const site = JSON.parse(readFileSync(file, 'utf8'));
    if (flags.style) { site.design = { style: flags.style }; delete site.nav.shape; }
    if (flags.brand) site.design.brand = flags.brand;
    writeFileSync(file, `${JSON.stringify(site, null, 2)}\n`);
    writeFileSync(join(dir, '.gitignore'), 'dist/\n.studio/\n');
    build(dir);
    console.log(`Created ${dir}\nEdit site.json, then run: glasscraft dev ${args[0]}`);
  },
  build() { const r = build(root(), flags.out ? { out: resolve(flags.out) } : {}); console.log(`Built ${r.pages} pages into ${r.out}`); },
  dev() { serve(root(), {}); },
  studio() { serve(root(), { studio: true }); },
  check() { if (!report(checkSite(build(root())))) process.exitCode = 1; },
  palette() { const p = paletteFrom(args[0] ?? '', { spread: Number(flags.spread ?? 45) }); const errors = checkStyle({ ...p, glassAlpha: { light: 0.5, dark: 0.45 } }); console.log(JSON.stringify(p, null, 2)); if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; } },
  list() {
    listStyles().forEach((s) => console.log(`${s.name.padEnd(8)} ${s.blurb}\n         Best for: ${s.bestFor}`));
    const row = (name, list) => console.log(`\n${name}\n  ${list.join(', ')}`);
    row('Presets', presets()); row('Materials', MATERIALS); row('Backdrops', BACKDROPS); row('Navigation', NAV_SHAPES); row('Floating layouts', floatLayouts); row('Sections', sectionTypes); row('Art', motifNames); row('Icons', iconNames);
  },
  icons() { console.log(iconNames.join('\n')); }
};

try {
  if (!COMMANDS[command]) { console.log(HELP); if (command && command !== 'help') process.exitCode = 1; } else COMMANDS[command]();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
