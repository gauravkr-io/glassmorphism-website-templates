import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { build, listStyles, NAV_SHAPES, SKILL } from '../skills/glass-website/engine/build.mjs';
import { checkSite, checkStyle } from '../skills/glass-website/engine/check.mjs';
import { contrast, hexToOklch, hexToRgb, oklch, paletteFrom } from '../skills/glass-website/engine/color.mjs';
import { art, motifNames } from '../skills/glass-website/engine/art.mjs';
import { href, inline, markdown } from '../skills/glass-website/engine/html.mjs';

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

test('art is repeatable and has unique ids', () => {
  const strip = (s) => s.replace(/a\d+(?=[a-z]?["')])/g, '');
  for (const name of motifNames) assert.equal(strip(art(name)), strip(art(name)));
  assert.notEqual(art('layers').match(/id="(a\d+b)"/)[1], art('layers').match(/id="(a\d+b)"/)[1]);
});

test('markdown handles the common blocks', () => {
  const html = markdown('## Title\n\nSome **bold**.\n\n- one\n- two\n\n```\n<b>\n```\n\n> quote');
  for (const part of ['<h2 id="title">', '<strong>bold</strong>', '<ul><li>one</li>', '&lt;b&gt;', '<blockquote>quote']) assert.ok(html.includes(part), part);
});
