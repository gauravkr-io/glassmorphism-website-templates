/** Builds every layout and a site to browse them, using the builder itself. */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, SKILL } from './build.mjs';
import { listLayouts } from './layouts.mjs';

const KINDS = { shop: 'Shop', portfolio: 'Portfolio', business: 'Business' };
const COMMAND = 'node skills/glass-website/scripts/glasscraft.mjs';
const LICENSE = 'https://opensource.org/license/mit';

/** What each layout is searched for, and who it suits. Used on the public gallery only. */
export const LISTING = {
  agency: ['Agency', 'studios and agencies that want their projects to speak first'],
  atelier: ['Design Studio', 'design studios, furniture makers and hardware brands'],
  cafe: ['Restaurant and Cafe', 'cafes, restaurants and anyone with a price list'],
  clinic: ['Clinic and Booking', 'clinics, salons and trades that live on appointments'],
  console: ['SaaS Dashboard', 'business software that is best explained by showing it'],
  crystal: ['App Landing Page', 'apps, design systems and interface kits'],
  dune: ['Minimal Beige', 'interiors, architecture and premium services that prefer quiet colour'],
  event: ['Event and Conference', 'festivals, conferences and anything with a date'],
  gadget: ['Single Product', 'one product with a few facts worth pointing at'],
  gallery: ['Photography Portfolio', 'photographers, illustrators and artists'],
  monolith: ['Jewellery and Interiors Shop', 'small ranges of beautiful objects'],
  portfolio: ['Developer Portfolio', 'developers, designers and writers showing their work'],
  product: ['Product Launch', 'startups and launches with one clear message'],
  reef: ['Travel', 'travel, nature and games with strong artwork'],
  resume: ['Resume and CV', 'job seekers who want a one-page CV with a web address'],
  retreat: ['Hotel and Retreat', 'hotels, cabins and retreats with a view to show'],
  runway: ['Fashion Shop', 'fashion labels and collections shown side by side'],
  shop: ['Ecommerce Shop', 'small online shops with a handful of products'],
  slab: ['Client Portal', 'finance tools, dashboards and client portals'],
  stillness: ['Wellness and Course', 'yoga, meditation and online courses'],
  strata: ['AI Startup', 'AI, cloud and consulting companies'],
  vellum: ['Pastel Brand', 'product design studios and friendly consumer brands'],
  workspace: ['Team Software', 'team tools and productivity apps']
};

const title = (l) => `${LISTING[l.name][0]} Glassmorphism Website Template`;
const media = (l, alt = `The ${l.label} layout in light and dark`) => ({ src: `assets/${l.name}.webp`, alt, width: 960, height: 600 });
const demo = (l) => `files/${l.name}/index.html`;

function templatePage(l, layouts, { repo, url }) {
  const [what, who] = LISTING[l.name];
  const description = `Free ${what.toLowerCase().replace(/\b(ai|saas|cv)\b/g, (w) => ({ ai: 'AI', saas: 'SaaS', cv: 'CV' })[w])} website template in a glassmorphism style. Light and dark mode, plain HTML and CSS, no dependencies.`;
  const others = layouts.filter((o) => o.kind === l.kind && o.name !== l.name);
  const start = layouts.filter((o) => o.kind === l.kind).indexOf(l);
  const near = [0, 1, 2].map((i) => others[(start + i) % others.length]);
  return {
    path: l.name, title: title(l), description, image: `assets/${l.name}.webp`,
    schema: { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: `${l.label}: ${title(l)}`, description, image: `${url}/assets/${l.name}.webp`, url: `${url}/${l.name}`, codeRepository: repo, programmingLanguage: ['HTML', 'CSS', 'JavaScript'], license: LICENSE, isAccessibleForFree: true, author: { '@type': 'Person', name: 'Gaurav Kumar', url: 'https://gauravkr.dev' } },
    sections: [
      { type: 'pagehead', title: `${what} *glassmorphism* website template`, text: `${l.about} Its name is ${l.label}, and it suits ${who}.`, actions: [{ label: 'Open the live demo', to: demo(l), icon: 'arrow-up-right' }, { label: 'Get it free on GitHub', to: repo }] },
      { type: 'showcase', items: [{ title: `What you get with ${l.label}`, text: 'A complete website in plain files, ready to edit and upload anywhere.', media: media(l, `${title(l)}, called ${l.label}, in light and dark mode`), points: ['Light and dark mode that follow the visitor', 'Glass navigation from clear to solid', 'Phone, tablet and desktop sizes', 'Free for paid and client work under the MIT License'] }] },
      { type: 'steps', id: 'use', title: 'Use this template', columns: 3, items: [
        { title: 'Download', text: 'Get the files from GitHub. You need Node 20 or newer.' },
        { title: 'Create your site', text: `Run \`${COMMAND} new sites/my-site --layout ${l.name}\`.` },
        { title: 'Make it yours', text: `Run \`${COMMAND} studio sites/my-site\` to change colour, blur and opacity live.` }] },
      { type: 'collection', id: 'more', title: `More ${KINDS[l.kind].toLowerCase()} templates`, columns: 3, items: near.map((o) => ({ title: title(o).replace(' Glassmorphism Website Template', ''), text: o.about, media: media(o), to: `/${o.name}`, more: 'See the template' })) }
    ]
  };
}

function gallerySite(layouts, { url, repo } = {}) {
  const online = Boolean(url && repo);
  const get = online ? { label: 'Get it on GitHub', to: repo } : { label: 'Read the guide', to: '/guide' };
  return {
    name: 'Glasscraft', logo: { icon: 'gem' }, ...(online && { url, image: 'assets/social.jpg' }),
    description: online ? `${layouts.length} free glassmorphism website templates for ecommerce, portfolio and business sites. Light and dark mode, live demos, plain HTML and CSS.` : `${layouts.length} glass layouts for shops, portfolios and businesses.`,
    design: { style: 'pearl', backdrop: 'softbox', material: 'crystal' }, theme: 'auto',
    nav: { shape: 'pill', opacity: { top: 0.35, scrolled: 0.66 }, items: [{ label: online ? 'Templates' : 'Layouts', to: '/#layouts', icon: 'layout-grid' }, { label: 'Guide', to: '/guide', icon: 'book-open' }], ...(online && { action: { label: 'GitHub', to: repo } }) },
    pages: [
      { path: 'index', title: online ? `${layouts.length} Free Glassmorphism Website Templates | Glasscraft` : `Glasscraft, ${layouts.length} glass layouts`,
        ...(online && { schema: { '@context': 'https://schema.org', '@graph': [
          { '@type': 'WebSite', name: 'Glasscraft', url: `${url}/` },
          { '@type': 'ItemList', name: 'Glassmorphism website templates', numberOfItems: layouts.length, itemListElement: layouts.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: title(l), url: `${url}/${l.name}` })) }] } }),
        sections: [
        { type: 'hero', variant: 'center', title: online ? `${layouts.length} free *glassmorphism* website templates` : `${layouts.length} layouts. *Your* words`, text: online ? 'For shops, portfolios and businesses. Open any of them, try dark mode, and move the navigation slider.' : 'Open any of them, try dark mode, and move the navigation slider. Every layout takes any content.', actions: [{ label: online ? 'See the templates' : 'See the layouts', to: '#layouts', icon: 'chevron-down' }, get], floats: { layout: 'scatter', items: [{ icon: 'shopping-bag', label: 'Shops' }, { icon: 'briefcase', label: 'Portfolios' }, { icon: 'store', label: 'Businesses' }, { icon: 'moon', label: 'Dark mode' }, { icon: 'sliders-horizontal', label: 'Opacity' }, { icon: 'palette', label: 'Your colour' }] } },
        { type: 'collection', id: 'layouts', title: 'Pick one', text: 'The filter shows what each demo was written for. All of them work for all three.', columns: 2, items: layouts.map((l) => ({ title: online ? `${l.label}: ${LISTING[l.name][0]}` : l.label, text: l.about, groups: [KINDS[l.kind]], tags: online ? [] : [`--layout ${l.name}`], media: media(l), to: online ? `/${l.name}` : demo(l), more: online ? 'See the template' : 'Open the demo' })) }
      ] },
      { path: 'guide', title: online ? 'How to Make a Glassmorphism Website' : 'Guide', description: online ? 'Make a glassmorphism website in five steps, from choosing a free template to publishing it. No design or coding experience needed.' : 'From nothing to a finished glass site in five steps.', sections: [
        { type: 'pagehead', title: online ? 'How to make a *glassmorphism* website' : 'From nothing to *finished*', text: 'Five steps. The first three take a few minutes.', ...(online && { actions: [get, { label: 'Read the full example', to: `${repo}/blob/main/GUIDE.md` }] }) },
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
      ] },
      ...(online ? layouts.map((l) => templatePage(l, layouts, { repo, url })) : [])
    ],
    footer: { groups: [{ title: 'Pages', links: [{ label: online ? 'Templates' : 'Layouts', to: '/#layouts' }, { label: 'Guide', to: '/guide' }] }, ...(online ? [{ title: 'Project', links: [{ label: 'GitHub', to: repo }, { label: 'MIT License', to: `${repo}/blob/main/LICENSE` }, { label: 'Made by Gaurav Kumar', to: 'https://gauravkr.dev' }] }] : [])] }
  };
}

/**
 * Without a url this is the local gallery. With `url` and `repo` it is the public
 * one, which adds a page for each template and keeps the made-up demos out of search.
 */
export function galleryGuide(out, { url, repo, social } = {}) {
  const layouts = listLayouts();
  const place = url && repo ? { url: url.replace(/\/$/, ''), repo: repo.replace(/\/$/, '') } : {};
  const source = mkdtempSync(join(tmpdir(), 'glasscraft-src-'));
  try {
    mkdirSync(join(source, 'assets'));
    for (const l of layouts) { const preview = join(SKILL, 'presets', l.name, 'preview.webp'); if (existsSync(preview)) copyFileSync(preview, join(source, 'assets', `${l.name}.webp`)); }
    if (social) copyFileSync(social, join(source, 'assets', 'social.jpg'));
    writeFileSync(join(source, 'site.json'), JSON.stringify(gallerySite(layouts, place)));
    const result = build(source, { out });
    for (const l of layouts) build(join(SKILL, 'presets', l.name), { out: join(out, 'files', l.name), noindex: Boolean(place.url) });
    return result;
  } finally { rmSync(source, { recursive: true, force: true }); }
}
