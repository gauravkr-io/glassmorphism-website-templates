#!/usr/bin/env node
/**
 * Optional visual check. Photographs every page in both themes at desktop and
 * phone size, and reports sideways scroll and script errors.
 * Needs Playwright: npm i -D playwright && npx playwright install chromium
 *
 *   node shots.mjs <built folder> [output folder]
 */
import { mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('Playwright is not installed. See the note at the top of this file.'); process.exit(1); }

const dir = resolve(process.argv[2] ?? 'dist');
const out = resolve(process.argv[3] ?? 'shots');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let problems = 0;
for (const [size, width, height] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce' });
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.html') && f !== '404.html')) {
      const page = await context.newPage();
      const note = (m) => { problems += 1; console.log(`${file} ${size} ${theme}: ${m}`); };
      page.on('pageerror', (e) => note(e.message));
      await page.goto(pathToFileURL(join(dir, file)).href);
      await page.evaluate((mode) => { window.glasscraft.set({ theme: mode }); return document.fonts.ready; }, theme);
      await page.waitForTimeout(250);
      const wide = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        return [...document.querySelectorAll('main *, .nav *, .foot *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.right > limit + 1 && !el.closest('.quotes, .scene, pre, .cta__art, .floats, svg, .hpan__cards, .hlook, .hwave__art, .hidx__pic, .hstage__art, .hshelf__art, .hcan__disc'); }).slice(0, 3).map((el) => el.className || el.tagName);
      });
      if (wide.length) note(`runs past the right edge: ${wide.join(', ')}`);
      const name = `${file.replace('.html', '')}-${size}-${theme}`;
      await page.screenshot({ path: join(out, `${name}.jpg`), type: 'jpeg', quality: 80 });
      if (theme === 'light' || process.argv.includes('--full')) await page.screenshot({ path: join(out, `${name}-full.jpg`), type: 'jpeg', quality: 72, fullPage: true });
      await page.close();
    }
    await context.close();
  }
}
await browser.close();
console.log(problems ? `${problems} problems` : 'No layout or script problems');
process.exitCode = problems ? 1 : 0;
