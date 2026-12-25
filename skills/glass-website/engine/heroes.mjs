/**
 * The page compositions. Every one accepts the same content: title, text,
 * note, actions, media, items, stats and tags. What is missing is borrowed from
 * the rest of the page, so a layout can be changed without rewriting anything.
 */
import { art } from './art.mjs';
import { esc, icon, inline, linkAttrs, plain } from './html.mjs';

const STAND_INS = ['layers', 'orbit', 'flow', 'spheres', 'window', 'arch', 'signal', 'landscape'];
const STAND_IN_ICONS = ['layers', 'compass', 'sparkles', 'heart', 'gauge', 'star'];

/** Puts hero content in one shape, whatever kind of page it came from. */
function gather(s, ctx) {
  const shop = ctx.site.products ?? [];
  const below = (ctx.page?.sections ?? []).filter((x) => x !== s);
  const products = (list) => list.map((p) => ({ title: p.name, text: p.text, media: p.media, price: ctx.money(p.price), id: p.id }));
  let items = s.items;
  if (!items) {
    const donor = below.find((x) => ['bento', 'cards', 'collection', 'showcase', 'steps'].includes(x.type) && x.items.length > 1);
    items = shop.length ? products(shop) : donor?.items ?? [];
  } else if (items.some((i) => i.product)) {
    items = items.map((i) => (i.product ? { ...products(shop.filter((p) => p.id === i.product))[0], ...i } : i));
  }
  items = items.map((i, n) => ({ ...i, icon: i.icon ?? STAND_IN_ICONS[n % STAND_IN_ICONS.length], media: i.media ?? { art: STAND_INS[n % STAND_INS.length], alt: '' } }));
  return {
    ...s, items,
    media: s.media ?? items[0]?.media ?? { art: 'layers', alt: '' },
    stats: s.stats ?? below.find((x) => x.type === 'stats')?.items ?? [],
    tags: s.tags ?? items.slice(0, 2).map((i) => plain(i.title)),
    actions: s.actions ?? []
  };
}

/** Items from a nearby section, for facts and steps the hero was not given. */
const about = (d) => d.nearby;

const COMPOSITIONS = {
  split: (d, h) => `<div class="wrap">${h.copy()}<div class="hero__visual" data-reveal><div class="visual glass ${d.media.src ? 'visual--portrait' : ''}">${h.picture(d.media)}</div>${h.floats}</div></div>`,

  center: (d, h) => `<div class="wrap">${h.copy()}${d.given.media ? `<div class="hero__visual" data-reveal><div class="visual glass">${h.picture(d.media)}</div></div>` : ''}</div>${h.floats}`,

  poster: (d, h) => `<div class="wrap"><div class="hero__text">${h.note}${h.title}</div><div class="hero__foot glass">${h.text}${h.buttons}</div></div>${h.floats}`,

  shelf: (d, h) => `<div class="wrap"><div class="hshelf__head"><div class="hero__text">${h.note}${h.title}</div><div class="hero__text">${h.text}${h.buttons}</div></div><ul class="hshelf">${d.items.slice(0, 4).map((i) => `<li>${h.box(i, 'hshelf__item', `<span class="hshelf__art">${h.cutout(i.media)}</span><span class="hshelf__label"><b>${inline(i.title)}</b>${i.price ? `<span>${esc(i.price)}</span>` : ''}</span>`)}</li>`).join('')}</ul><div class="hshelf__plank glass"></div></div>`,

  horizon: (d, h) => `<div class="wrap"><div class="hero__text">${h.note}${h.title}${h.text}${h.buttons}</div><ul class="hhorizon glass">${d.items.slice(0, 3).map((i) => `<li>${h.box(i, '', `${h.badge(i.icon)}<span><b>${inline(i.title)}</b><span class="soft">${inline(i.text ?? i.price ?? '')}</span></span>`)}</li>`).join('')}</ul></div>${h.floats}`,

  window: (d, h) => `<div class="wrap"><div class="hwin glass"><svg class="hwin__ribbon" viewBox="0 0 600 700" preserveAspectRatio="none" aria-hidden="true"><path d="M260 0C80 170 90 330 240 460S420 640 380 700H470C520 560 440 460 320 340S230 120 380 0Z"/></svg>
<div class="hwin__side">${h.note}<p class="hwin__lede">${inline(d.aside?.title ?? plain(d.items[0]?.title ?? ''))}</p><p class="soft">${inline(d.aside?.text ?? d.items[0]?.text ?? '')}</p><div class="hwin__stack"><i></i><i></i><i></i><div class="hwin__card"><span class="tile-ic">${icon(d.aside?.icon ?? 'sparkles')}</span><b>${esc(d.aside?.card ?? d.actions[0]?.label ?? '')}</b><span class="hwin__tags">${d.tags.slice(0, 3).map((t) => `<span>${esc(t)}</span>`).join('')}</span></div></div></div>
<div class="hwin__sheet"><div class="hero__text">${h.title}${h.text}${h.buttons}</div></div>
<ul class="hwin__tiles">${d.items.slice(0, 6).map((i, n) => `<li class="tone${n % 6}">${h.box(i, 'tile', `<span class="tile-ic">${h.mark(i.icon)}</span><b>${inline(i.title)}</b>`)}</li>`).join('')}</ul></div></div>`,

  panorama: (d, h) => `<div class="hpan__view">${h.picture(d.media)}<div class="wrap hpan__over"><div class="row">${d.tags.map((t) => `<span class="pill-pane">${esc(t)}</span>`).join('')}</div>${d.stats.length ? `<dl class="hpan__facts">${d.stats.slice(0, 3).map((x) => `<div class="pill-pane"><dt>${inline(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}</dl>` : ''}</div></div>
<div class="wrap"><div class="hpan__head"><div class="hero__text">${h.note}${h.title}${h.text}${h.buttons}</div>${d.progress ? `<div class="hpan__meter glass"><b>${inline(d.progress.label)}</b>${h.meter(d.progress)}</div>` : ''}</div>
<div class="hpan__row" data-pager><ul class="hpan__cards" tabindex="0" aria-label="${esc(plain(d.title))}">${d.items.map((i) => `<li>${h.box(i, 'card glass', `<span class="card__media">${h.picture(i.media)}</span>${i.tags?.[0] ? `<span class="tag">${esc(i.tags[0])}</span>` : ''}<b class="h3">${inline(i.title)}</b>`)}</li>`).join('')}</ul><div class="pager"></div></div></div>`,

  wave: (d, h) => `<div class="hwave__art">${h.cutout(d.media)}</div><svg width="0" height="0" class="sr" aria-hidden="true"><clipPath id="wave-clip" clipPathUnits="objectBoundingBox"><path d="M.045 0H.93C1.02 0 1.01 .1 .985 .19C.95 .32 .86 .42 .83 .58C.8 .74 .85 .82 .835 .92C.828 .975 .8 1 .76 1H.045C.02 1 0 .97 0 .93V.07C0 .03 .02 0 .045 0Z"/></clipPath></svg>
<div class="wrap"><div class="hwave"><div class="hwave__pane"></div><svg class="hwave__edge" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wave-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--shine)"/><stop offset=".45" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--rim)"/></linearGradient></defs><path d="M.045 .001H.93C1.02 .001 1.01 .1 .985 .19C.95 .32 .86 .42 .83 .58C.8 .74 .85 .82 .835 .92C.828 .975 .8 .999 .76 .999H.045C.02 .999 .001 .97 .001 .93V.07C.001 .03 .02 .001 .045 .001Z"/></svg>${h.copy(`<ul class="hwave__points">${d.items.slice(0, 3).map((i) => `<li><span class="tile-ic">${h.mark(i.icon)}</span><b>${inline(i.title)}</b></li>`).join('')}</ul>`)}</div>
${d.stats.length ? `<dl class="hwave__stats glass">${d.stats.slice(0, 4).map((x) => `<div>${x.icon ? icon(x.icon) : ''}<dt>${inline(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}</dl>` : ''}</div>`,

  kit: (d, h) => `<div class="wrap"><div class="hshelf__head"><div class="hero__text">${h.note}${h.title}</div><div class="hero__text">${h.text}</div></div><div class="hkit">${h.controls(false)}</div></div>`,

  panel: (d, h) => `<div class="wrap hpanel">${h.copy()}<div class="hkit hkit--plate glass"><div class="hkit__bar"><b>${esc(d.controls?.title ?? h.site.name)}</b>${icon('minus')}</div>${h.controls(true)}</div></div>`,

  dashboard: (d, h) => `<div class="wrap"><div class="hdash glass"><aside class="hdash__side"><b class="hdash__brand">${icon(h.site.logo?.icon ?? 'layout-grid')}${esc(h.site.name)}</b><ul>${h.nav.items.slice(0, 5).map((i, n) => `<li><a class="${n ? '' : 'on'}" ${linkAttrs(i.to)}>${icon(i.icon ?? 'folder')}<span>${esc(i.label)}</span>${icon('chevron-right')}</a></li>`).join('')}</ul></aside>
<div class="hdash__main"><div class="hero__text">${h.note}${h.title}${h.text}</div><ul class="hdash__tiles">${d.items.slice(0, 6).map((i, n) => `<li class="tone${n % 6}">${h.box(i, 'tile', `<span class="tile-ic tile-ic--big">${h.mark(i.icon)}</span><b>${inline(i.title)}</b>`)}</li>`).join('')}</ul>${h.buttons}</div>
<div class="hdash__more">${d.progress ? `<div class="tile hdash__ring">${h.ring(d.progress)}<b>${inline(d.progress.label)}</b></div>` : ''}<div class="tile hdash__list">${d.items.slice(0, 4).map((i) => `<details><summary>${h.mark(i.icon)}${inline(i.title)}${icon('chevron-down')}</summary><p class="soft">${inline(i.text ?? '')}</p></details>`).join('')}</div>${d.stats.length ? `<dl class="hdash__stats">${d.stats.slice(0, 2).map((x) => `<div class="tile"><dt class="soft">${inline(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}</dl>` : ''}</div></div></div>`,

  layers: (d, h) => `<div class="wrap"><div class="hlay glass"><i class="hlay__ghost"></i><div class="hlay__a glass"><div class="hero__text">${h.note}${h.title}${h.text}${h.buttons}</div></div>${d.items.slice(0, 2).map((i, n) => h.box(i, `hlay__${'bc'[n]} glass`, `<span class="hlay__copy"><b class="h3">${inline(i.title)}</b><span class="soft">${inline(i.text ?? '')}</span></span><span class="hlay__pic">${h.cutout(i.media)}</span>`)).join('')}</div></div>`,

  shards: (d, h) => `<div class="hshard"><div class="hshard__grid" aria-hidden="true"></div>${d.items.slice(0, 4).map((i, n) => h.box(i, `hshard__t hshard__t${n + 1} glass`, `${h.picture(i.media)}<span class="hshard__name">${inline(i.title)}${i.price ? `, ${esc(i.price)}` : ''}</span>`)).join('')}<div class="hshard__card glass"><div class="hero__text">${h.note}${h.title}${h.text}${h.buttons}</div></div></div>`,

  tilt: (d, h) => COMPOSITIONS.shards(d, h),

  canvas: (d, h) => `<div class="wrap"><div class="hcan glass"><div class="hcan__side"><p class="hcan__lede">${inline(d.aside?.title ?? plain(d.items[0]?.title ?? h.site.name))}</p><p class="hcan__sub">${inline(d.aside?.subtitle ?? h.site.name)}</p><p class="soft">${inline(d.aside?.text ?? h.site.description)}</p>
<div class="hcan__stack">${'<i></i>'.repeat(4)}${h.box({ to: d.aside?.to ?? d.actions[0]?.to }, 'hcan__card', `<span class="hcan__cta"><b>${esc(d.aside?.card ?? d.actions[0]?.label ?? '')}</b><span class="hcan__key">${icon(d.aside?.icon ?? 'arrow-up-right')}</span></span><span class="hcan__tags">${d.tags.slice(0, 3).map((t) => `<span>${esc(t)}</span>`).join('')}</span>`)}</div></div>
<div class="hcan__sheet"><svg class="hcan__ribbon" viewBox="0 0 700 760" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="can-r" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" style="stop-color:color-mix(in oklab,var(--s2) 55%,var(--s1))"/><stop offset="1" style="stop-color:color-mix(in oklab,var(--s2) 90%,var(--fill))" stop-opacity=".96"/></linearGradient></defs><path d="M250 0C90 170 90 390 250 560C340 650 400 690 420 760H452C466 640 420 580 340 500C220 380 250 190 420 0Z" fill="url(#can-r)"/></svg>
<div class="hero__text">${h.note}${h.title}${h.text}${h.buttons}</div>${d.links.length ? `<ul class="hcan__links">${d.links.map((i) => `<li><a ${linkAttrs(i.to)}>${esc(i.label)}</a></li>`).join('')}</ul>` : ''}</div>
<ul class="hcan__tiles">${d.items.slice(0, 6).map((i) => `<li>${h.box(i, '', `<b>${inline(i.title)}</b><span>${inline(i.text ?? i.price ?? '')}</span>`)}</li>`).join('')}<li class="hcan__blank" aria-hidden="true"></li><li class="hcan__disc" aria-hidden="true"><i></i></li></ul></div></div>`,

  cockpit: (d, h) => {
    const groups = [...new Set(d.items.slice(0, 6).flatMap((i) => i.groups ?? []))].slice(0, 2);
    const steps = d.steps ?? about(d).slice(0, 5).map((i) => i.title ?? i.q);
    const at = Math.min(d.progress?.value ?? 1, steps.length);
    return `<div class="wrap"><div class="hcock"><div class="hcock__side"><div class="hcock__quick">${d.items.filter((i) => i.to).slice(0, 3).map((i) => `<a ${linkAttrs(i.to)} aria-label="${esc(plain(i.title))}">${h.mark(i.icon)}</a>`).join('')}</div></div>
<div class="hcock__body"><div class="hcock__head">${h.title}</div>
<div class="hcock__main" data-filter-group>${groups.length > 1 ? `<div class="hcock__tabs" role="group" aria-label="${esc(h.t.filter)}"><button type="button" data-filter="*" aria-pressed="true">${esc(h.t.all)}</button>${groups.map((g) => `<button type="button" data-filter="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>` : ''}${h.note}${h.text}
<ul class="hcock__tiles">${d.items.slice(0, 6).map((i) => `<li data-tags="${esc((i.groups ?? []).join('|'))}">${h.box(i, '', `<span class="puff">${h.mark(i.icon)}</span><b>${inline(i.title)}</b>`)}</li>`).join('')}</ul>
<div class="hcock__foot"><div class="hcock__bar">${h.nav.search ? `<button type="button" data-open="search" aria-label="${esc(h.t.search)}">${icon('search')}</button>` : ''}<button type="button" data-theme-toggle aria-label="${esc(h.t.toDark)}">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button><button type="button" data-toast="${esc(d.controls?.toast ?? plain(d.title))}" aria-label="${esc(d.controls?.toastLabel ?? 'Show a message')}">${icon('bell')}</button></div>${h.buttons}</div></div>
<div class="hcock__more">${steps.length ? `<div data-steps="${esc(JSON.stringify(steps))}"><div class="hcock__pages"><button type="button" data-turn="-1" aria-label="${esc(h.t.previous)}">${icon('chevron-left')}<span>${esc(h.t.previous)}</span></button>${steps.map((_, i) => `<button type="button" data-step-to="${i + 1}" aria-current="${i + 1 === at ? 'step' : 'false'}">${i + 1}</button>`).join('')}</div><div class="hcock__ring">${h.ring({ value: at, max: steps.length })}<b aria-live="polite">${esc(plain(steps[at - 1]))}</b></div></div>` : ''}
<div class="hcock__list">${d.items.slice(0, 4).map((i) => `<details><summary><span class="dot">${h.mark(i.icon)}</span>${inline(i.title)}${icon('chevron-down')}</summary><p>${inline(i.text ?? '')}</p></details>`).join('')}${h.nav.items.length ? `<label class="hcock__go"><select data-go aria-label="${esc(h.t.choose)}"><option value="">${esc(d.controls?.select ?? h.t.choose)}</option>${h.nav.items.map((i) => `<option value="${h.href(i.to)}">${esc(i.label)}</option>`).join('')}</select>${icon('chevron-down')}</label>` : ''}</div></div></div></div></div>`;
  },

  lookbook: (d, h) => `<div class="wrap"><div class="hshelf__head"><div class="hero__text">${h.note}${h.title}</div><div class="hero__text">${h.text}${h.buttons}</div></div><ul class="hlook">${d.items.slice(0, 5).map((i) => `<li class="glass">${h.box(i, '', `${h.picture(i.media)}<span class="hlook__cap"><b>${inline(i.title)}</b><span>${esc(i.price ?? i.tags?.[0] ?? '')}</span></span>`)}</li>`).join('')}</ul></div>`,

  stage: (d, h) => { const hot = d.items.find((i) => i.id); return `<div class="wrap"><div class="hero__text">${h.note}${h.title}</div><div class="hstage"><ul class="hstage__side">${d.points.slice(0, 2).map((i) => `<li><b>${inline(i.title)}</b><span class="soft">${inline(i.text ?? '')}</span></li>`).join('')}</ul><div class="hstage__art">${h.cutout(d.media)}</div><ul class="hstage__side">${d.points.slice(2, 4).map((i) => `<li><b>${inline(i.title)}</b><span class="soft">${inline(i.text ?? '')}</span></li>`).join('')}</ul></div><div class="hstage__bar glass">${h.text}${hot ? `<span class="price">${esc(hot.price)}</span><button class="btn btn--fill" type="button" data-add="${esc(hot.id)}">${esc(h.t.add)} ${esc(plain(hot.title))}${icon('plus')}</button>` : h.buttons}</div></div>`; },

  board: (d, h) => `<div class="wrap hboard">${h.copy()}<div class="hboard__list glass"><span class="hboard__art">${h.cutout(d.media)}</span><ul>${d.items.slice(0, 6).map((i) => `<li>${h.box(i, '', `<span class="hboard__line"><b>${inline(i.title)}</b><i></i><span class="price">${esc(i.price ?? i.tags?.[0] ?? '')}</span></span><span class="soft">${inline(i.text ?? '')}</span>`)}</li>`).join('')}</ul></div></div>`,

  profile: (d, h) => `<div class="wrap hprof"><aside class="hprof__card glass"><div class="hprof__pic">${h.picture(d.media)}</div><p class="h3">${esc(d.person?.name ?? h.site.name)}</p><p class="soft">${inline(d.person?.role ?? h.site.description)}</p>${d.person?.ways ? `<div class="ways">${d.person.ways.map((w) => (w.to ? `<a ${linkAttrs(w.to)}>${icon(w.icon)}${esc(w.label)}</a>` : `<div>${icon(w.icon)}${esc(w.label)}</div>`)).join('')}</div>` : ''}${h.buttons}</aside><div class="hprof__main"><div class="hero__text">${h.note}${h.title}${h.text}</div>${d.stats.length ? `<dl class="stats glass">${d.stats.map((x) => `<div><dt>${inline(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}</dl>` : ''}<ul class="hprof__items">${d.items.slice(0, 4).map((i) => `<li>${h.box(i, 'glass', `${h.badge(i.icon)}<span><b>${inline(i.title)}</b><span class="soft">${inline(i.text ?? '')}</span></span>`)}</li>`).join('')}</ul></div></div>`,

  mosaic: (d, h) => `<div class="hmos"><ul class="hmos__wall">${Array.from({ length: 8 }, (_, n) => d.items[n % d.items.length]).filter(Boolean).map((i, n) => `<li${n >= d.items.length ? ' aria-hidden="true"' : ''}>${n < d.items.length ? h.box(i, '', `${h.picture(i.media)}<span class="hmos__cap">${inline(i.title)}</span>`) : h.picture({ ...i.media, alt: '', seed: `${n}` })}</li>`).join('')}</ul><div class="hmos__card glass"><div class="hero__text">${h.note}${h.title}${h.text}${h.buttons}</div></div></div>`,

  index: (d, h) => `<div class="wrap">${h.copy()}<ul class="hidx">${d.items.slice(0, 6).map((i) => `<li>${h.box(i, '', `<b>${inline(i.title)}</b><span class="hidx__meta soft">${esc(i.tags?.join(', ') ?? i.price ?? '')}</span><span class="hidx__pic glass">${h.picture(i.media)}</span>`)}</li>`).join('')}</ul></div>`,

  booking: (d, h) => `<div class="wrap hbook">${h.copy(`<ul class="ticks">${d.items.slice(0, 4).map((i) => `<li>${icon('check')}<span>${inline(i.title)}</span></li>`).join('')}</ul>`)}${h.form}</div>`
};

export const heroVariants = Object.keys(COMPOSITIONS);

/** Which floating layouts suit a composition. The first is used for any other. */
const FLOATS = { split: ['edges', 'orbit', 'column', 'scatter', 'constellation', 'arc'], center: ['scatter', 'constellation', 'arc'], poster: [null, 'arc'], horizon: [null, 'arc'] };
function fitFloats(spec, variant) {
  const allowed = FLOATS[variant];
  if (!spec || !allowed) return null;
  const wanted = spec.layout ?? 'orbit';
  const layout = allowed.includes(wanted) || spec.items.some((i) => i.x != null) ? wanted : allowed[0];
  return layout && { ...spec, layout };
}

/** Working controls for the kit and panel layouts. Labels can all be replaced. */
function controls(d, h, plate) {
  const c = d.controls ?? {};
  const [first, second] = d.actions;
  const tabs = d.items.slice(0, 3);
  const link = (a, cls) => (a ? `<a class="btn ${cls}" ${linkAttrs(a.to)}>${esc(a.label)}</a>` : '');
  const card = d.items[0];
  return `<div class="k-row">${plate ? '' : link(first, 'btn--fill k-big')}${link(second ?? first, 'btn--glass k-big')}<button class="ibtn gem k-key" type="button" data-theme-toggle aria-label="${esc(h.t.toDark)}">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button></div>
<button class="k-search gem" type="button" data-open="search">${icon('search')}<span>${esc(c.search ?? h.t.searchHint)}</span><i class="gem">${icon('plus')}</i></button>
<label class="k-select gem">${icon('compass')}<select data-go aria-label="${esc(c.select ?? h.t.choose)}"><option value="">${esc(c.select ?? h.t.choose)}</option>${h.nav.items.map((i) => `<option value="${h.href(i.to)}">${esc(i.label)}</option>`).join('')}</select>${icon('chevron-down')}</label>
<label class="k-switch gem"><span>${esc(c.toggle ?? h.t.motion)}</span><span class="switch"><input type="checkbox" role="switch" data-look="motion" checked></span></label>
<div class="k-tabs gem" data-tabs><div role="tablist" aria-label="${esc(plain(d.title))}">${tabs.map((i, n) => `<button type="button" role="tab" id="kt${n}" aria-controls="kp${n}" aria-selected="${!n}"${n ? ' tabindex="-1"' : ''}>${inline(i.title)}</button>`).join('')}</div>${tabs.map((i, n) => `<p role="tabpanel" id="kp${n}" aria-labelledby="kt${n}"${n ? ' hidden' : ''}>${inline(i.text ?? '')}</p>`).join('')}</div>
<button class="k-toast gem" type="button" data-toast="${esc(c.toast ?? plain(d.items[1]?.title ?? h.site.name))}">${icon('bell')}<span>${esc(c.toastLabel ?? 'Show a message')}</span></button>
${card ? h.box(card, 'k-card glass', `<span class="k-card__pic">${h.cutout(card.media)}</span><b>${inline(card.title)}</b>`) : ''}
<div class="k-plan glass"><b class="h3">${inline(c.card?.title ?? d.items[2]?.title ?? '')}</b><span class="soft">${inline(c.card?.text ?? d.items[2]?.text ?? '')}</span>${link(c.card?.action ?? first, 'btn--fill')}</div>`;
}

export function renderHero(s, ctx, parts) {
  const variant = s.variant ?? 'split';
  if (!COMPOSITIONS[variant]) throw new Error(`Unknown hero variant "${variant}". Choose from: ${heroVariants.join(', ')}`);
  const d = { ...gather(s, ctx), given: s };
  d.nearby = (ctx.page?.sections ?? []).find((x) => x !== s && ['steps', 'bento', 'cards', 'showcase', 'faq'].includes(x.type))?.items ?? [];
  d.links = s.links ?? (ctx.site.footer?.groups?.[0]?.links ?? ctx.nav.items).slice(0, 5);
  d.points = s.points ?? (s.items && !s.items[0]?.product ? s.items : about(d).map((i) => ({ title: i.title ?? i.q, text: i.text ?? i.a })));

  const note = s.note ? `<p class="hero__note">${s.note.icon ? icon(s.note.icon) : ''}${inline(s.note.text ?? s.note)}</p>` : '';
  const title = `<h1>${inline(s.title)}</h1>`;
  const text = s.text ? `<p class="lead">${inline(s.text)}</p>` : '';
  const buttons = parts.buttons(d.actions);
  let eager = true;
  const h = {
    site: ctx.site, nav: ctx.nav, t: ctx.text, href: parts.href, mark: parts.mark, badge: parts.badge, note, title, text, buttons,
    floats: parts.floats(fitFloats(s.floats, variant), plain(s.title)),
    copy: (extra = '') => `<div class="hero__text">${note}${title}${text}${buttons}${extra}</div>`,
    picture: (m) => { const out = parts.picture(m, { eager }); eager = false; return out; },
    cutout: (m) => (m.art ? art(m.art, { seed: m.seed ?? m.art, bare: true, label: esc(m.alt ?? '') }) : parts.picture(m, { eager: true })),
    /** Links go to a page. Products go in the basket. Anything else is plain. */
    box: (i, cls, inner) => (i.to ? `<a class="${cls}" ${linkAttrs(i.to)}>${inner}</a>` : i.id ? `<button class="${cls}" type="button" data-add="${esc(i.id)}" aria-label="${esc(`${ctx.text.add} ${plain(i.title)}`)}">${inner}</button>` : `<div class="${cls}">${inner}</div>`),
    meter: (p) => `<span class="meter" role="img" aria-label="${esc(`${p.value} / ${p.max}`)}">${Array.from({ length: p.max }, (_, n) => `<i class="${n < p.value ? 'on' : ''}"></i>`).join('')}</span>`,
    ring: (p) => { const gap = 0.025; const part = 1 / p.max; return `<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${esc(`${p.value} / ${p.max}`)}">${Array.from({ length: p.max }, (_, n) => `<circle cx="60" cy="60" r="46" pathLength="1" class="${n < p.value ? `on on${n % 4}` : ''}" stroke-dasharray="${(part - gap).toFixed(3)} 1" stroke-dashoffset="${(-(n * part)).toFixed(3)}"/>`).join('')}<text x="60" y="70" text-anchor="middle">${esc(p.show ?? p.value)}</text></svg>`; }
  };
  h.controls = (plate) => controls(d, h, plate);
  h.form = variant === 'booking' ? parts.form({ id: 'booking', form: s.form ?? ctx.page?.sections.find((x) => x.type === 'contact' && x.form)?.form ?? {} }, ctx) : '';
  const extra = variant === 'center' && s.media ? ' has-visual' : '';
  return `<section class="hero hero--${variant}${extra}"${s.id ? ` id="${esc(s.id)}"` : ''}>${COMPOSITIONS[variant](d, h)}</section>`;
}
