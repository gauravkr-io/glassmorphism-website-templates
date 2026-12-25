/** Turns a style plus the site's design settings into CSS custom properties. */
import { hexToRgb, paletteFrom } from './color.mjs';

const triplet = (hex) => hexToRgb(hex).join(' ');
const STACK = { serif: 'Georgia, "Times New Roman", serif', sans: 'system-ui, -apple-system, "Segoe UI", sans-serif' };

export const FONTS = {
  inter: { family: 'Inter', files: ['inter'], range: '100 900' },
  'schibsted-grotesk': { family: 'Schibsted Grotesk', files: ['schibsted-grotesk'], range: '400 900' },
  archivo: { family: 'Archivo', files: ['archivo'], range: '100 900', stretch: '62% 125%' },
  newsreader: { family: 'Newsreader', files: ['newsreader', 'newsreader-italic'], range: '200 800', serif: true },
  'hanken-grotesk': { family: 'Hanken Grotesk', files: ['hanken-grotesk'], range: '100 900' },
  'bricolage-grotesque': { family: 'Bricolage Grotesque', files: ['bricolage-grotesque'], range: '200 800' },
  'familjen-grotesk': { family: 'Familjen Grotesk', files: ['familjen-grotesk'], range: '400 700' },
  'young-serif': { family: 'Young Serif', files: ['young-serif'], range: '400', serif: true },
  unbounded: { family: 'Unbounded', files: ['unbounded'], range: '200 900' }
};

export function fontFaces(names, prefix) {
  return [...new Set(names)].flatMap((name) => {
    const font = FONTS[name];
    if (!font) throw new Error(`Unknown font "${name}". Choose from: ${Object.keys(FONTS).join(', ')}`);
    return font.files.map((file) => `@font-face{font-family:"${font.family}";font-style:${file.endsWith('-italic') ? 'italic' : 'normal'};font-weight:${font.range};${font.stretch ? `font-stretch:${font.stretch};` : ''}font-display:swap;src:url("${prefix}${file}.woff2") format("woff2")}`);
  }).join('\n');
}

const familyOf = (name) => `"${FONTS[name].family}", ${FONTS[name].serif ? STACK.serif : STACK.sans}`;

/** Merges overrides from site.json into a style. */
export function resolveStyle(base, design = {}) {
  const style = structuredClone(base);
  if (design.brand) {
    const palette = paletteFrom(design.brand, { spread: design.spread });
    Object.assign(style.light, palette.light);
    Object.assign(style.dark, palette.dark);
  }
  for (const key of ['material', 'backdrop']) if (typeof design[key] === 'string') style[key] = design[key];
  if (typeof design.radius === 'number') style.radius = design.radius;
  if (typeof design.blur === 'number') style.blur = design.blur;
  Object.assign(style.fonts, design.fonts);
  Object.assign(style.type, design.type);
  if (design.glassOpacity) Object.assign(style.glassAlpha, typeof design.glassOpacity === 'number' ? { light: design.glassOpacity, dark: design.glassOpacity } : design.glassOpacity);
  Object.assign(style.light, design.light);
  Object.assign(style.dark, design.dark);
  return style;
}

function themeTokens(style, theme) {
  const t = style[theme];
  const dark = theme === 'dark';
  const light = (a) => `rgb(255 255 255 / ${a})`;
  return {
    '--bg': t.bg, '--s1': t.s1, '--s2': t.s2, '--s3': t.s3, '--s4': t.s4,
    '--ink': t.ink, '--soft': t.soft, '--accent': t.accent, '--fill': t.fill, '--on-fill': t.onFill,
    '--glass': triplet(t.glass), '--glass-a': style.glassAlpha[theme], '--shade': triplet(t.shade),
    '--shadow-a': dark ? 0.75 : 0.42,
    '--rim': light(dark ? 0.17 : 0.78), '--shine': light(dark ? 0.24 : 0.95), '--sheen': light(dark ? 0.07 : 0.42), '--flute': dark ? 0.32 : 1,
    '--line': `color-mix(in oklab, ${t.ink} 13%, transparent)`, '--line-strong': `color-mix(in oklab, ${t.ink} 34%, transparent)`
  };
}

const block = (selector, tokens) => `${selector}{${Object.entries(tokens).map(([k, v]) => `${k}:${v}`).join(';')}}`;

export function themeCss(style, { nav, scope = '' }) {
  const round = style.radius >= 18;
  const shared = {
    '--font-display': familyOf(style.fonts.display), '--font-body': familyOf(style.fonts.body),
    '--display-weight': style.type.weight, '--display-tracking': style.type.tracking, '--display-leading': style.type.leading,
    '--display-stretch': style.type.stretch ?? '100%', '--display-scale': style.type.scale ?? 1,
    '--r': `${style.radius}px`, '--r-btn': round ? '999px' : `${Math.min(style.radius, 10)}px`, '--r-nav': round ? '999px' : `${style.radius}px`,
    '--blur': `${style.blur}px`, '--ease': 'cubic-bezier(.2,.75,.25,1)', '--gutter': 'clamp(1rem, 4vw, 3rem)',
    '--nav-top': nav.opacity.top, '--nav-scrolled': nav.opacity.scrolled
  };
  return [block(`:root${scope}`, shared), block(`:root${scope}[data-theme="light"]`, themeTokens(style, 'light')), block(`:root${scope}[data-theme="dark"]`, themeTokens(style, 'dark'))].join('\n');
}
