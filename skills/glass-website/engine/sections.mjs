/** One render function per section type. Each takes its JSON and returns HTML. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { art, seeded } from './art.mjs';
import { esc, href, icon, inline, linkAttrs, markdown, plain, slug } from './html.mjs';

const reveal = 'data-reveal';
const fail = (message) => { throw new Error(message); };

function button(action, fallback = 'fill') {
  const kind = action.kind ?? fallback;
  return `<a class="btn btn--${kind}" ${linkAttrs(action.to)}>${esc(action.label)}${icon(action.icon ?? 'arrow-right')}</a>`;
}
const buttons = (actions = []) => (actions.length ? `<div class="row">${actions.map((a, i) => button(a, i ? 'glass' : 'fill')).join('')}</div>` : '');

/** An icon can be a library name or a file supplied by the site owner. */
function mark(value) {
  if (!value) return '';
  if (typeof value === 'string') return icon(value);
  return `<img src="${esc(value.src)}" alt="" width="28" height="28">`;
}
const badge = (value) => (value ? `<span class="badge">${mark(value)}</span>` : '');

function picture(media, { eager = false } = {}) {
  if (!media) return '';
  if (media.art) return art(media.art, { seed: media.seed ?? media.alt ?? media.art, label: esc(media.alt ?? '') });
  if (typeof media.alt !== 'string') fail(`Image "${media.src}" needs an "alt" text. Use "" if it is only decoration.`);
  return `<img src="${esc(media.src)}" alt="${esc(media.alt)}"${media.width ? ` width="${media.width}" height="${media.height}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

function head(s, level = 2) {
  if (!s.title) return '';
  return `<div class="head${s.align === 'center' ? ' head--center' : ''}${s.align === 'split' ? ' head--split' : ''}" ${reveal}><h${level}>${inline(s.title)}</h${level}>${s.text ? `<p class="lead">${inline(s.text)}</p>` : ''}</div>`;
}

/* Floating icons ---------------------------------------------------------- */

/** Positions are percentages of the layer. "hug" layouts frame a picture. */
const LAYOUTS = {
  orbit: (count) => (i) => { const a = (i / count) * Math.PI * 2 - Math.PI / 2 + 0.35; return [50 + 51 * Math.cos(a), 50 + 47 * Math.sin(a)]; },
  scatter: (count, r) => (i) => { const left = i % 2 === 0; const rows = Math.ceil(count / 2); const y = 14 + (Math.floor(i / 2) + 0.5) * (74 / rows) + (r() - 0.5) * 8; return [left ? 7.5 + r() * 3 : 92.5 - r() * 3, y]; },
  edges: (count) => (i) => { const left = i % 2 === 0; const rows = Math.ceil(count / 2); const y = 10 + (Math.floor(i / 2) + 0.5) * (80 / rows); return [left ? 2 + (Math.floor(i / 2) % 2) * 6 : 98 - (Math.floor(i / 2) % 2) * 6, y]; },
  arc: (count) => (i) => { const t = count === 1 ? 0.5 : i / (count - 1); return [6 + t * 88, 72 - Math.sin(t * Math.PI) * 60]; },
  column: (count) => (i) => [97, 8 + (i + 0.5) * (84 / count)]
};
export const floatLayouts = [...Object.keys(LAYOUTS), 'constellation'];

export function floats(spec, seed = 'floats') {
  if (!spec?.items?.length) return '';
  const linked = spec.layout === 'constellation';
  const layout = LAYOUTS[linked ? 'scatter' : spec.layout ?? 'orbit'] ?? fail(`Unknown floats layout "${spec.layout}". Choose from: ${floatLayouts.join(', ')}`);
  const r = seeded(seed);
  const place = layout(spec.items.length, r);
  const points = spec.items.map((item, i) => (item.x != null ? [item.x, item.y] : place(i)));
  const lines = linked ? points.map(([x, y], i) => { const next = points[i + 2]; return next ? `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${next[0].toFixed(1)}" y2="${next[1].toFixed(1)}"/>` : ''; }).join('') : '';
  const chips = spec.items.map((item, i) => {
    const depth = item.depth ?? 0.5 + r() * 0.8;
    return `<li class="float" data-depth="${depth.toFixed(2)}" style="--x:${points[i][0].toFixed(1)}%;--y:${points[i][1].toFixed(1)}%"><span class="glass${item.label ? '' : ' solo'}" style="--z:${(0.86 + depth * 0.16).toFixed(2)};--t:${(5.5 + r() * 3.5).toFixed(1)}s;--dl:-${(r() * 6).toFixed(1)}s">${mark(item.icon)}${item.label ? esc(item.label) : `<span class="sr">${esc(item.name ?? (typeof item.icon === 'string' ? item.icon : ''))}</span>`}</span></li>`;
  }).join('');
  return `<ul class="floats">${lines ? `<svg class="floats__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>` : ''}${chips}</ul>`.replace(/^<ul class="floats">(<svg[\s\S]*?<\/svg>)/, '<div class="floats">$1<ul style="display:contents">').replace(/<\/ul>$/, lines ? '</ul></div>' : '</ul>');
}

/* Sections ---------------------------------------------------------------- */

const wrap = (s, inner, cls = '') => `<section class="section ${cls}"${s.id ? ` id="${esc(s.id)}"` : ''}><div class="wrap">${inner}</div></section>`;
const tags = (list = []) => (list.length ? `<div class="row">${list.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : '');

function cardBody(item, level = 3) {
  return `${badge(item.icon)}<h${level}>${inline(item.title)}</h${level}>${item.text ? `<p>${inline(item.text)}</p>` : ''}${tags(item.tags)}${item.to ? `<span class="more">${esc(item.more ?? '')}${icon('arrow-up-right')}</span>` : ''}`;
}
/** A linked card is one link, so its label must not depend on "Read more". */
function card(item, cls = '', extra = '') {
  const media = item.media ? `<div class="card__media">${picture(item.media)}</div>` : '';
  const tag = item.to ? 'a' : 'div';
  return `<${tag} class="card glass ${item.to ? 'lift' : ''} ${cls}" ${item.to ? linkAttrs(item.to) : ''} ${extra} ${reveal}>${media}<div class="card__in">${cardBody(item)}</div></${tag}>`;
}

const RENDER = {
  hero(s) {
    const variant = s.variant ?? 'split';
    const note = s.note ? `<p class="hero__note">${s.note.icon ? icon(s.note.icon) : ''}${inline(s.note.text ?? s.note)}</p>` : '';
    const layer = floats(s.floats, plain(s.title));
    const media = s.media ? `<div class="hero__visual" ${reveal}><div class="visual glass ${s.media.src ? 'visual--portrait' : ''}">${picture(s.media, { eager: true })}</div>${variant === 'split' ? layer : ''}</div>` : '';
    const title = `<h1>${inline(s.title)}</h1>`;
    const text = s.text ? `<p class="lead">${inline(s.text)}</p>` : '';
    const outer = variant === 'split' && s.media ? '' : layer;
    if (!['split', 'center', 'poster'].includes(variant)) fail(`Unknown hero variant "${variant}"`);
    const inner = variant === 'poster'
      ? `<div class="hero__text">${note}${title}</div><div class="hero__foot glass">${text}${buttons(s.actions)}</div>`
      : `<div class="hero__text">${note}${title}${text}${buttons(s.actions)}</div>${media}`;
    return `<section class="hero hero--${variant}${s.media ? ' has-visual' : ''}"${s.id ? ` id="${esc(s.id)}"` : ''}><div class="wrap">${inner}</div>${outer}</section>`;
  },
  pagehead: (s) => `<section class="pagehead"><div class="wrap"><h1>${inline(s.title)}</h1>${s.text ? `<p class="lead">${inline(s.text)}</p>` : ''}${buttons(s.actions)}</div></section>`,
  stats: (s) => wrap(s, `${head(s)}<dl class="stats glass" ${reveal}>${s.items.map((i) => `<div><dt>${inline(i.label)}</dt><dd>${esc(i.value)}</dd></div>`).join('')}</dl>`, 'section--tight'),
  strip: (s) => wrap(s, `${s.title ? `<p class="soft" style="text-align:center;margin-bottom:1.4rem">${inline(s.title)}</p>` : ''}<div class="strip">${s.items.map((i) => (i.src ? `<img src="${esc(i.src)}" alt="${esc(i.label)}" loading="lazy">` : `<span>${mark(i.icon)}${esc(i.label)}</span>`)).join('')}</div>`, 'section--tight'),
  cards: (s) => wrap(s, `${head(s)}<div class="grid" style="--cols:${s.columns ?? 3}">${s.items.map((i) => card(i)).join('')}</div>`),
  bento: (s) => wrap(s, `${head(s)}<div class="grid bento">${s.items.map((i) => { const w = i.width ?? 2; return card(i, `w${w}${w > 3 && i.media ? ' wide' : ''}`); }).join('')}</div>`),
  showcase: (s) => wrap(s, `${head(s)}<ul class="showcase">${s.items.map((i) => `<li ${reveal}><div class="showcase__text">${badge(i.icon)}<h3>${inline(i.title)}</h3><p class="lead">${inline(i.text)}</p>${i.points ? `<ul class="ticks">${i.points.map((p) => `<li>${icon('check')}<span>${inline(p)}</span></li>`).join('')}</ul>` : ''}${i.action ? button(i.action, 'glass') : ''}</div><div class="hero__visual"><div class="visual glass">${picture(i.media)}</div></div></li>`).join('')}</ul>`),
  steps: (s) => wrap(s, `${head(s)}<ol class="grid steps" style="--cols:${s.columns ?? s.items.length}">${s.items.map((i, n) => `<li class="card glass" ${reveal}><span class="steps__n" aria-hidden="true">${n + 1}</span><h3>${inline(i.title)}</h3><p>${inline(i.text)}</p></li>`).join('')}</ol>`),
  timeline: (s) => wrap(s, `${head(s)}<ol class="timeline">${s.items.map((i) => `<li class="glass" ${reveal}><p class="timeline__when">${esc(i.when)}</p><div class="timeline__body"><h3>${inline(i.title)}</h3>${i.meta ? `<p>${inline(i.meta)}</p>` : ''}${i.text ? `<p class="soft">${inline(i.text)}</p>` : ''}${tags(i.tags)}</div></li>`).join('')}</ol>`),
  collection(s, ctx) {
    const groups = [...new Set(s.items.flatMap((i) => i.groups ?? []))];
    const bar = groups.length > 1 ? `<div class="filters" role="group" aria-label="${esc(ctx.text.filter)}"><button type="button" data-filter="*" aria-pressed="true">${esc(ctx.text.all)}</button>${groups.map((g) => `<button type="button" data-filter="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>` : '';
    return wrap(s, `${head(s)}<div data-filter-group>${bar}<div class="grid" style="--cols:${s.columns ?? 3}">${s.items.map((i) => card(i, '', `data-tags="${esc((i.groups ?? []).join('|'))}"`)).join('')}</div></div>`);
  },
  gallery: (s) => wrap(s, `${head(s)}<div class="gallery">${s.items.map((i) => `<button class="glass lift" type="button" data-shot="${esc(i.caption)}">${picture(i.media)}<span>${esc(i.caption)}</span></button>`).join('')}</div>`),
  products(s, ctx) {
    const items = s.items ? s.items.map((id) => ctx.site.products.find((p) => p.id === id) ?? fail(`Product "${id}" is not in "products"`)) : ctx.site.products;
    const groups = s.items ? [] : [...new Set(items.map((p) => p.group).filter(Boolean))];
    const bar = groups.length > 1 ? `<div class="filters" role="group" aria-label="${esc(ctx.text.filter)}"><button type="button" data-filter="*" aria-pressed="true">${esc(ctx.text.all)}</button>${groups.map((g) => `<button type="button" data-filter="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>` : '';
    return wrap(s, `${head(s)}<div data-filter-group>${bar}<div class="grid" style="--cols:${s.columns ?? 3}">${items.map((p) => `<article class="card glass" data-tags="${esc(p.group ?? '')}" ${reveal}><div class="card__media">${picture(p.media)}</div><h3>${esc(p.name)}</h3><p>${inline(p.text)}</p><div class="card__foot"><span class="price">${esc(ctx.money(p.price))}</span><button class="btn btn--fill btn--sm" type="button" data-add="${esc(p.id)}" aria-label="${esc(`${ctx.text.add} ${p.name}`)}">${esc(ctx.text.add)}${icon('plus')}</button></div></article>`).join('')}</div></div>`);
  },
  pricing(s, ctx) {
    const both = s.items.some((p) => p.yearly != null);
    const show = (p, period) => (typeof p[period] === 'number' ? ctx.money(p[period]) : p[period] ?? (typeof p.monthly === 'number' ? ctx.money(p.monthly) : p.monthly));
    return wrap(s, `<div data-pricing>${head(s)}${both ? `<div class="seg toggle" role="group" aria-label="${esc(ctx.text.billing)}" style="margin-bottom:1.6rem"><button type="button" data-period="monthly" aria-pressed="true">${esc(ctx.text.monthly)}</button><button type="button" data-period="yearly" aria-pressed="false">${esc(ctx.text.yearly)}</button></div>` : ''}<div class="grid" style="--cols:${s.items.length}">${s.items.map((p) => `<div class="card plan glass${p.pick ? ' plan--pick' : ''}" ${reveal}><h3>${esc(p.name)}</h3><p>${inline(p.text)}</p><p class="plan__price"><span data-monthly="${esc(show(p, 'monthly'))}" data-yearly="${esc(show(p, 'yearly'))}">${esc(show(p, 'monthly'))}</span>${p.unit ? ` <small>${esc(p.unit)}</small>` : ''}</p><ul class="ticks">${p.points.map((x) => `<li>${icon('check')}<span>${inline(x)}</span></li>`).join('')}</ul>${button(p.action, p.pick ? 'fill' : 'glass')}</div>`).join('')}</div></div>`);
  },
  quotes: (s) => wrap(s, `${head(s)}<div class="quotes" tabindex="0" role="region" aria-label="${esc(plain(s.title))}">${s.items.map((q) => `<figure class="glass"><blockquote>${inline(q.quote)}</blockquote><figcaption><strong>${esc(q.name)}</strong><br><span class="soft">${esc(q.role)}</span></figcaption></figure>`).join('')}</div>`),
  people: (s) => wrap(s, `${head(s)}<div class="grid" style="--cols:${s.columns ?? 3}">${s.items.map((p) => `<div class="card person glass" ${reveal}>${p.media?.src ? picture(p.media) : badge(p.icon ?? 'user')}<h3>${esc(p.name)}</h3><p>${inline(p.role)}</p>${p.text ? `<p>${inline(p.text)}</p>` : ''}</div>`).join('')}</div>`),
  faq: (s) => wrap(s, `<div class="split">${head(s)}<div class="faq">${s.items.map((q) => `<details class="glass"><summary>${esc(q.q)}${icon('chevron-down')}</summary><div><p>${inline(q.a)}</p></div></details>`).join('')}</div></div>`),
  countdown: (s, ctx) => wrap(s, `${head(s)}<div class="count glass" role="timer" data-until="${esc(s.until)}" ${reveal}>${['days', 'hours', 'minutes', 'seconds'].map((u) => `<div><b>00</b><span>${esc(ctx.text[u])}</span></div>`).join('')}</div>`, 'section--tight'),
  cta: (s) => wrap(s, `<div class="cta glass" ${reveal}><h2>${inline(s.title)}</h2>${s.text ? `<p class="lead">${inline(s.text)}</p>` : ''}${buttons(s.actions)}${s.art ? `<div class="cta__art">${art(s.art, { bare: true })}</div>` : ''}</div>`),
  prose: (s, ctx) => wrap(s, `<article class="prose glass">${markdown(s.src ? readFileSync(join(ctx.root, s.src), 'utf8') : s.markdown)}</article>`),
  contact(s, ctx) {
    const f = s.form;
    const uid = s.id ?? 'contact';
    const fields = f?.fields ?? [{ label: 'Name', name: 'name', autocomplete: 'name' }, { label: 'Email', name: 'email', type: 'email', autocomplete: 'email' }, { label: 'Message', name: 'message', type: 'textarea' }];
    const control = (x) => {
      const id = `${uid}-${slug(x.name ?? x.label)}`;
      const common = `class="input" id="${id}" name="${esc(x.name ?? slug(x.label))}" data-label="${esc(x.label)}" aria-describedby="${id}-e" ${x.optional ? '' : 'required'}${x.autocomplete ? ` autocomplete="${esc(x.autocomplete)}"` : ''}`;
      const input = x.type === 'textarea' ? `<textarea ${common}></textarea>` : x.type === 'select' ? `<select ${common}><option value="">${esc(ctx.text.choose)}</option>${x.options.map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : `<input ${common} type="${esc(x.type ?? 'text')}">`;
      return `<div class="field"><label for="${id}">${esc(x.label)}${x.optional ? ` <span class="soft">(${esc(ctx.text.optional)})</span>` : ''}</label>${input}<p class="field__error" id="${id}-e" hidden></p></div>`;
    };
    const short = fields.filter((x) => x.type !== 'textarea');
    const long = fields.filter((x) => x.type === 'textarea');
    const mail = f?.mailto ? ` data-mail="${esc(f.mailto)}"` : '';
    const form = f === false ? '' : `<form class="contact glass" data-form${mail} ${f?.action ? `action="${href(f.action)}" method="post"` : ''} ${reveal}><div class="contact__two">${short.map(control).join('')}</div>${long.map(control).join('')}<button class="btn btn--fill" type="submit">${esc(f?.submit ?? ctx.text.send)}${icon('send')}</button></form>`;
    const ways = s.ways ? `<div class="ways">${s.ways.map((w) => (w.to ? `<a ${linkAttrs(w.to)}>${icon(w.icon)}${esc(w.label)}</a>` : `<div>${icon(w.icon)}${esc(w.label)}</div>`)).join('')}</div>` : '';
    return wrap(s, `<div class="split"><div class="head" ${reveal}><h2>${inline(s.title)}</h2>${s.text ? `<p class="lead">${inline(s.text)}</p>` : ''}${ways}</div>${form}</div>`);
  }
};

export const sectionTypes = Object.keys(RENDER);

export function renderSection(section, ctx) {
  const render = RENDER[section.type] ?? fail(`Unknown section type "${section.type}". Choose from: ${sectionTypes.join(', ')}`);
  return render(section, ctx);
}
