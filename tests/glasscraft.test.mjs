import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { build, listStyles, NAV_SHAPES, SKILL } from '../skills/glass-website/engine/build.mjs';
import { checkSite, checkStyle } from '../skills/glass-website/engine/check.mjs';
import { contrast, hexToOklch, hexToRgb, oklch, paletteFrom } from '../skills/glass-website/engine/color.mjs';
import { art, motifNames } from '../skills/glass-website/engine/art.mjs';
import { href, iconNames, inline, markdown } from '../skills/glass-website/engine/html.mjs';
import { applyLayout, contentFor, layoutNames, layoutSite, listLayouts, purposes } from '../skills/glass-website/engine/layouts.mjs';
import { galleryGuide, LISTING } from '../skills/glass-website/engine/gallery.mjs';
import { heroVariants } from '../skills/glass-website/engine/heroes.mjs';
import { sectionTypes } from '../skills/glass-website/engine/sections.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const work = mkdtempSync(join(tmpdir(), 'glasscraft-'));
after(() => rmSync(work, { recursive: true, force: true }));
let made = 0;

function siteFrom(preset, change = () => {}) {
  const dir = join(work, `site-${made += 1}`);
  cpSync(join(SKILL, 'presets', preset), dir, { recursive: true });
  const site = JSON.parse(readFileSync(join(dir, 'site.json'), 'utf8'));
  change(site);
  writeFileSync(join(dir, 'site.json'), JSON.stringify(site));
  return dir;
}
const home = (result) => readFileSync(join(result.out, 'index.html'), 'utf8');

test('known contrast values', () => {
  assert.equal(contrast([0, 0, 0], [255, 255, 255]), 21);
  assert.ok(Math.abs(contrast(hexToRgb('#767676'), [255, 255, 255]) - 4.54) < 0.01);
});

test('OKLCH survives a round trip', () => {
  for (const hex of ['#4f2fe0', '#e4572e', '#1db954']) {
    const { l, c, h } = hexToOklch(hex);
    hexToRgb(oklch(l, c, h)).forEach((v, i) => assert.ok(Math.abs(v - hexToRgb(hex)[i]) <= 1));
  }
});

test('every built-in style passes contrast at any opacity', () => {
  for (const style of listStyles()) assert.deepEqual(checkStyle(style), [], style.name);
});

test('palettes pass contrast for colours across the wheel', () => {
  for (let hue = 0; hue < 360; hue += 15) for (const [l, c] of [[0.35, 0.1], [0.6, 0.2], [0.85, 0.15], [0.5, 0]]) {
    const hex = oklch(l, c, hue);
    assert.deepEqual(checkStyle({ ...paletteFrom(hex), glassAlpha: { light: 0.5, dark: 0.45 } }), [], hex);
  }
});

for (const preset of readdirSync(join(SKILL, 'presets'))) {
  test(`the ${preset} preset builds with no errors`, () => assert.deepEqual(checkSite(build(siteFrom(preset))).errors, []));
}

test('every style and navigation shape builds', () => {
  for (const { name } of listStyles()) for (const shape of NAV_SHAPES) {
    const result = build(siteFrom('retreat', (s) => { s.design = { style: name }; s.nav.shape = shape; }));
    assert.match(home(result), new RegExp(`data-style="${name}"[^>]*data-nav="${shape}"`));
  }
});

test('navigation opacity reaches the CSS and is checked', () => {
  const result = build(siteFrom('retreat', (s) => { s.nav.opacity = { top: 0.05, scrolled: 0.8 }; }));
  const css = readFileSync(join(result.out, 'assets/gc/site.css'), 'utf8');
  assert.match(css, /--nav-top:0\.05;--nav-scrolled:0\.8/);
  assert.throws(() => build(siteFrom('retreat', (s) => { s.nav.opacity = 40; })), /between 0 and 1/);
});

test('only the chosen controls appear', () => {
  const html = home(build(siteFrom('retreat', (s) => { s.controls = ['theme']; })));
  assert.match(html, /data-theme-toggle/);
  assert.doesNotMatch(html, /id="gc-panel"/);
});

test('content cannot inject markup or unsafe links', () => {
  const html = home(build(siteFrom('retreat', (s) => { s.pages[0].sections[0].title = '<img src=x onerror=alert(1)>'; s.pages[0].description = '</script><script>alert(1)</script>'; })));
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /<script>alert/);
  assert.throws(() => href('javascript:alert(1)'), /not allowed/);
  assert.throws(() => inline('[x](javascript:void)'), /not allowed/);
});

test('mistakes are named clearly', () => {
  assert.throws(() => build(siteFrom('retreat', (s) => { s.pages[0].sections[1].type = 'carousel'; })), /Page "index", section 2.*Unknown section type/);
  assert.throws(() => build(siteFrom('retreat', (s) => { s.design.style = 'glassy'; })), /Style "glassy" is not known/);
});

test('the checker catches broken links', () => {
  const { errors } = checkSite(build(siteFrom('retreat', (s) => { s.nav.items[0].to = '/missing'; s.nav.items[1].to = '/#nowhere'; })));
  assert.ok(errors.some((e) => e.includes('missing.html')) && errors.some((e) => e.includes('nowhere')));
});

test('the build never writes over its own source', () => {
  const dir = siteFrom('retreat');
  assert.throws(() => build(dir, { out: dir }), /cannot contain/);
  assert.ok(existsSync(join(dir, 'site.json')));
});

test('a build only clears folders that Glasscraft made', () => {
  const dir = siteFrom('retreat');
  const out = mkdtempSync(join(work, 'out-'));
  build(dir, { out });
  build(dir, { out });
  const taken = mkdtempSync(join(work, 'taken-'));
  writeFileSync(join(taken, 'notes.txt'), 'keep');
  assert.throws(() => build(dir, { out: taken }), /did not make/);
  assert.throws(() => galleryGuide(taken), /did not make/);
  assert.deepEqual(readdirSync(taken), ['notes.txt']);
});

test('a rebuild keeps files the owner added and removes its own old ones', () => {
  const dir = siteFrom('runway');
  mkdirSync(join(dir, 'assets/photos'), { recursive: true });
  writeFileSync(join(dir, 'assets/photos/old.txt'), 'old');
  const { out, site } = build(dir);
  const added = ['CNAME', 'google123.html', 'assets/mine.txt', 'assets/gc/mine.txt'];
  added.forEach((file) => writeFileSync(join(out, file), 'mine'));
  const outside = join(dir, 'outside.txt');
  writeFileSync(outside, 'keep');
  writeFileSync(join(out, 'assets/gc/files.txt'), `${readFileSync(join(out, 'assets/gc/files.txt'), 'utf8')}../outside.txt\n`);
  const removed = `${site.pages.at(-1).path}.html`;
  assert.ok(existsSync(join(out, removed)));

  rmSync(join(dir, 'assets/photos/old.txt'));
  const file = join(dir, 'site.json');
  const changed = JSON.parse(readFileSync(file, 'utf8'));
  changed.pages.pop();
  const broken = structuredClone(changed);
  broken.pages[0].sections.push({ type: 'nope' });
  writeFileSync(file, JSON.stringify(broken));
  assert.throws(() => build(dir));
  writeFileSync(file, JSON.stringify(changed));
  const result = build(dir);

  added.forEach((name) => assert.equal(readFileSync(join(out, name), 'utf8'), 'mine', name));
  assert.ok(existsSync(outside), 'the list cannot reach outside the folder');
  assert.ok(!existsSync(join(out, removed)));
  assert.ok(!existsSync(join(out, 'assets/photos/old.txt')));
  assert.ok(!checkSite(result).errors.some((e) => e.startsWith('google123')));
});

test('art is repeatable and has unique ids', () => {
  const strip = (s) => s.replace(/a\d+(?=[a-z]?["')])/g, '');
  for (const name of motifNames) assert.equal(strip(art(name)), strip(art(name)));
  assert.notEqual(art('layers').match(/id="(a\d+b)"/)[1], art('layers').match(/id="(a\d+b)"/)[1]);
});

test('markdown handles the common blocks', () => {
  const html = markdown('## Title\n\nSome **bold**.\n\n- one\n- two\n\n```\n<b>\n```\n\n> quote');
  for (const part of ['<h2 id="title">', '<strong>bold</strong>', '<ul><li>one</li>', '&lt;b&gt;', '<blockquote>quote']) assert.ok(html.includes(part), part);
});

const REPO = fileURLToPath(new URL('..', import.meta.url));
const CLI = join(SKILL, 'scripts/glasscraft.mjs');
const cli = (argv, input) => spawnSync(process.execPath, [CLI, ...argv], { cwd: work, input, encoding: 'utf8' });

test('there are twenty-three layouts and each has its own composition', () => {
  assert.equal(layoutNames().length, 23);
  assert.equal(new Set(listLayouts().map((l) => l.hero)).size, 23);
  for (const l of listLayouts()) {
    assert.equal(layoutSite(l.name).pages[0].sections[0].variant, l.hero, l.name);
    assert.ok(existsSync(join(SKILL, 'presets', l.name, 'preview.webp')), `${l.name} has a preview`);
  }
});

test('every layout works with shop, portfolio and business content', () => {
  for (const layout of layoutNames()) for (const purpose of purposes) {
    const from = contentFor(layout, purpose);
    const dir = siteFrom(from, (s) => Object.assign(s, applyLayout(s, layout)));
    assert.deepEqual(checkSite(build(dir)).errors, [], `${layout} for ${purpose}`);
  }
});

test('changing layout keeps words, pages, products and links', () => {
  const before = layoutSite('shop');
  for (const name of layoutNames()) {
    const after = applyLayout(before, name);
    const { variant: a, ...heroBefore } = before.pages[0].sections[0];
    const { variant: b, ...heroAfter } = after.pages[0].sections[0];
    assert.deepEqual(heroAfter, heroBefore);
    assert.deepEqual(after.pages.slice(1), before.pages.slice(1));
    assert.deepEqual([after.products, after.nav.items, after.name], [before.products, before.nav.items, before.name]);
  }
});

test('every hero copes with nothing but a title', () => {
  for (const variant of heroVariants) {
    const result = build(siteFrom('retreat', (s) => { s.nav.items = []; delete s.nav.action; s.footer = {}; s.pages = [{ path: 'index', title: 'Bare', sections: [{ type: 'hero', variant, title: 'Bare' }] }]; }));
    assert.deepEqual(checkSite(result).errors, [], variant);
    assert.doesNotMatch(home(result), /undefined|\[object|NaN/, variant);
  }
});

test('every section type builds', () => {
  const extra = [
    { type: 'stats', items: [{ value: '4', label: 'Rooms' }] },
    { type: 'quotes', title: 'Said', items: [{ quote: 'Good.', name: 'A', role: 'B' }] },
    { type: 'prose', markdown: '## Hello\n\nText.' }
  ];
  const used = new Set(extra.map((s) => s.type));
  for (const name of layoutNames()) for (const p of layoutSite(name).pages) for (const s of p.sections) used.add(s.type);
  assert.deepEqual(sectionTypes.filter((t) => !used.has(t)), []);
  assert.deepEqual(checkSite(build(siteFrom('retreat', (s) => { s.pages[0].sections.push(...extra); }))).errors, []);
});

test('names and emails with dollar signs are kept as typed', () => {
  assert.equal(cli(['new', 'sites/dollar', '--layout', 'resume', '--name', 'Cash $& Co']).status, 0);
  const site = JSON.parse(readFileSync(join(work, 'sites/dollar/site.json'), 'utf8'));
  assert.ok(site.pages[0].title.startsWith('Cash $& Co'), site.pages[0].title);
  assert.equal(cli(['start'], 'Dollar Mail\n1\n1\nnone\nauto\n30\na$&b@shop.test\n').status, 0);
  assert.ok(readFileSync(join(work, 'sites/dollar-mail/site.json'), 'utf8').includes('a$&b@shop.test'));
});

test('the setup questions make a working site', () => {
  const run = cli(['start'], 'Bluebell & Co\n1\n3\n7a2e8c\ndark\n10\nshop@bluebell.test\n');
  assert.equal(run.status, 0, run.stderr);
  const dir = join(work, 'sites/bluebell-co');
  const site = JSON.parse(readFileSync(join(dir, 'site.json'), 'utf8'));
  assert.deepEqual([site.name, site.theme, site.design.brand, site.nav.opacity.top, site.pages[0].sections[0].variant], ['Bluebell & Co', 'dark', '#7a2e8c', 0.1, 'lookbook']);
  assert.equal(site.checkout, 'mailto:shop@bluebell.test');
  assert.deepEqual(checkSite(build(dir)).errors, []);
  assert.notEqual(cli(['new', 'sites/bluebell-co']).status, 0, 'it must not write over a site');
  assert.equal(cli(['layout', 'sites/bluebell-co', 'reef', '--keep', 'colours']).status, 0);
  const changed = JSON.parse(readFileSync(join(dir, 'site.json'), 'utf8'));
  assert.deepEqual([changed.name, changed.design.brand, changed.pages[0].sections[0].variant], ['Bluebell & Co', '#7a2e8c', 'wave']);
  assert.ok(existsSync(join(dir, 'site.backup.json')));
});

test('unusual answers are asked again, not accepted', () => {
  const run = cli(['start'], 'Odd\n9\n2\n99\n1\npurple\n#123\nblue\nlight\n400\n0\nnot-an-email\nme@odd.test\n');
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.match(/try that again/g).length, 6);
});

test('the examples in the beginner guide work', () => {
  const guide = readFileSync(join(REPO, 'GUIDE.md'), 'utf8');
  const examples = [...guide.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => m[1].trim());
  const parse = (t) => JSON.parse(t.startsWith('{') ? t : `{${t.replace(/,$/, '')}}`);
  const [headline, product, opacity, faq, media, logo, address] = examples.map(parse);
  const dir = siteFrom('runway', (s) => {
    Object.assign(s.pages[0].sections[0], headline); s.products.push({ ...product, ...media }); Object.assign(s.nav, opacity);
    s.pages[0].sections.push(faq); Object.assign(s, logo, address);
  });
  writeFileSync(join(dir, 'custom.css'), '');
  cpSync(join(SKILL, 'presets/shop/preview.webp'), join(dir, 'assets/night-train.webp'));
  writeFileSync(join(dir, 'assets/logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  const result = build(dir);
  assert.deepEqual(checkSite(result).errors, []);
  assert.ok(existsSync(join(result.out, 'sitemap.xml')));
});

test('the documents point at things that exist', () => {
  for (const file of ['README.md', 'GUIDE.md', 'AGENTS.md']) {
    const text = readFileSync(join(REPO, file), 'utf8');
    for (const [, link] of [...text.matchAll(/\]\(([^)#\s]+)[^)]*\)/g), ...text.matchAll(/src="([^"]+)"/g)]) if (!/^https?:/.test(link)) assert.ok(existsSync(join(REPO, link)), `${file}: ${link}`);
    for (const [, name] of text.matchAll(/--layout (\w+)/g)) assert.ok(layoutNames().includes(name), `${file}: ${name}`);
  }
  const readme = readFileSync(join(REPO, 'README.md'), 'utf8');
  assert.ok(readme.includes(`${iconNames.length} icons and ${motifNames.length} illustrations`));
  assert.ok(readme.includes(`${sectionTypes.length} section types`));
});

test('every coding agent gets the same skills', () => {
  const skills = readdirSync(join(REPO, 'skills')).sort();
  const linked = join(REPO, '.agents/skills');
  assert.deepEqual(readdirSync(linked).sort(), skills);
  const agents = readFileSync(join(REPO, 'AGENTS.md'), 'utf8');
  for (const name of skills) {
    const source = readFileSync(join(REPO, 'skills', name, 'SKILL.md'), 'utf8');
    const [, front] = source.match(/^---\n([\s\S]*?)\n---\n/);
    const fields = Object.fromEntries(front.split('\n').map((line) => line.split(/:\s(.*)/s).slice(0, 2)));
    assert.deepEqual(Object.keys(fields).sort(), ['description', 'name'], `${name}: only fields every agent understands`);
    assert.equal(fields.name, name);
    assert.ok(fields.description.length <= 1024, `${name}: description is too long`);
    assert.ok(agents.includes(`skills/${name}/SKILL.md`), `AGENTS.md: ${name}`);
    // Windows may check links out as text files that hold the target path.
    const link = join(linked, name);
    if (existsSync(join(link, 'SKILL.md'))) assert.equal(readFileSync(join(link, 'SKILL.md'), 'utf8'), source);
    else assert.equal(readFileSync(link, 'utf8'), `../../skills/${name}`);
  }
  const plugin = JSON.parse(readFileSync(join(REPO, '.claude-plugin/plugin.json'), 'utf8'));
  const { version } = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8'));
  assert.equal(plugin.version, version);
});

test('the public gallery is ready for search engines', () => {
  assert.deepEqual(Object.keys(LISTING).sort(), layoutNames().sort());
  const out = join(work, 'public');
  const url = 'https://example.test/templates';
  const result = galleryGuide(out, { url: `${url}/`, repo: 'https://github.com/example/templates', social: join(REPO, 'docs/social.jpg') });
  assert.deepEqual(checkSite(result).errors, []);
  const map = readFileSync(join(out, 'sitemap.xml'), 'utf8');
  const titles = new Set();
  const descriptions = new Set();
  for (const name of layoutNames()) {
    const html = readFileSync(join(out, `${name}.html`), 'utf8');
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    descriptions.add(html.match(/name="description" content="(.*?)"/)[1]);
    assert.ok(html.includes(`<link rel="canonical" href="${url}/${name}">`));
    assert.ok(html.includes(`<meta property="og:image" content="${url}/assets/${name}.webp">`));
    assert.ok(!html.includes('noindex'));
    assert.equal(JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1]).url, `${url}/${name}`);
    assert.ok(map.includes(`<loc>${url}/${name}</loc>`));
    assert.ok(readFileSync(join(out, `files/${name}/index.html`), 'utf8').includes('content="noindex"'), `${name}: made-up demos stay out of search`);
  }
  assert.equal(titles.size, layoutNames().length);
  assert.equal(descriptions.size, layoutNames().length);
  assert.ok(readFileSync(join(out, '404.html'), 'utf8').includes('<base href="/templates/">'));
});
