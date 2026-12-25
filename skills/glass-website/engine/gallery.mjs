/** Builds every layout and an index to browse them, using the builder itself. */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, SKILL } from './build.mjs';
import { listLayouts } from './layouts.mjs';

const KINDS = { shop: 'Shop', portfolio: 'Portfolio', business: 'Business' };
const COMMAND = 'node skills/glass-website/scripts/glasscraft.mjs';

function gallerySite(layouts) {
  return {
    name: 'Glasscraft', description: `${layouts.length} glass layouts for shops, portfolios and businesses.`, logo: { icon: 'gem' },
    design: { style: 'pearl', backdrop: 'softbox', material: 'crystal' }, theme: 'auto',
    nav: { shape: 'pill', opacity: { top: 0.35, scrolled: 0.66 }, items: [{ label: 'Layouts', to: '/#layouts', icon: 'layout-grid' }, { label: 'Guide', to: '/guide', icon: 'book-open' }] },
    pages: [
      { path: 'index', title: `Glasscraft, ${layouts.length} glass layouts`, sections: [
        { type: 'hero', variant: 'center', title: `${layouts.length} layouts. *Your* words`, text: 'Open any of them, try dark mode, and move the navigation slider. Every layout takes any content.', actions: [{ label: 'See the layouts', to: '#layouts', icon: 'chevron-down' }, { label: 'Read the guide', to: '/guide' }], floats: { layout: 'scatter', items: [{ icon: 'shopping-bag', label: 'Shops' }, { icon: 'briefcase', label: 'Portfolios' }, { icon: 'store', label: 'Businesses' }, { icon: 'moon', label: 'Dark mode' }, { icon: 'sliders-horizontal', label: 'Opacity' }, { icon: 'palette', label: 'Your colour' }] } },
        { type: 'collection', id: 'layouts', title: 'Pick one', text: 'The filter shows what each demo was written for. All of them work for all three.', columns: 2, items: layouts.map((l) => ({ title: l.label, text: l.about, groups: [KINDS[l.kind]], tags: [`--layout ${l.name}`], media: { src: `assets/${l.name}.webp`, alt: `The ${l.label} layout in light and dark`, width: 960, height: 600 }, to: `files/${l.name}/index.html`, more: 'Open the demo' })) }
      ] },
      { path: 'guide', title: 'Guide', description: 'From nothing to a finished glass site in five steps.', sections: [
        { type: 'pagehead', title: 'From nothing to *finished*', text: 'Five steps. The first three take a few minutes.' },
        { type: 'steps', id: 'steps', columns: 3, items: [
          { title: 'Start', text: `Run \`${COMMAND} start\` and answer seven questions.` },
          { title: 'Shape it', text: `Run \`${COMMAND} studio sites/your-site\`. Try layouts and colours, then press Save.` },
          { title: 'Write it', text: 'Open `site.json` in your site folder and replace the words.' },
          { title: 'Check it', text: `Run \`${COMMAND} check sites/your-site\` and fix anything it names.` },
          { title: 'Publish it', text: 'Upload the `dist` folder to any static host.' }] },
        { type: 'faq', id: 'help', title: 'When you are stuck', items: [
          { q: 'I changed site.json and the page broke', a: 'Look for a missing comma or quote. The terminal names the page and section that failed.' },
          { q: 'Can I change layout after writing my content?', a: `Yes. Run \`${COMMAND} layout sites/your-site reef\`. Your words stay.` },
          { q: 'How do I use my own photos?', a: 'Put them in the `assets` folder of your site and use `{ "src": "assets/photo.webp", "alt": "What it shows" }`.' }] }
      ] }
    ],
    footer: { groups: [{ title: 'Pages', links: [{ label: 'Layouts', to: '/#layouts' }, { label: 'Guide', to: '/guide' }] }] }
  };
}

export function galleryGuide(out) {
  const layouts = listLayouts();
  const source = mkdtempSync(join(tmpdir(), 'glasscraft-src-'));
  try {
    mkdirSync(join(source, 'assets'));
    for (const l of layouts) { const preview = join(SKILL, 'presets', l.name, 'preview.webp'); if (existsSync(preview)) copyFileSync(preview, join(source, 'assets', `${l.name}.webp`)); }
    writeFileSync(join(source, 'site.json'), JSON.stringify(gallerySite(layouts)));
    const result = build(source, { out });
    for (const l of layouts) build(join(SKILL, 'presets', l.name), { out: join(out, 'files', l.name) });
    return result;
  } finally { rmSync(source, { recursive: true, force: true }); }
}
