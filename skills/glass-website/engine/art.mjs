/**
 * Generated illustrations. They are inline SVG painted with theme tokens, so
 * each one recolours itself when the visitor switches theme or style.
 */
let count = 0;

export function seeded(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const n = (v) => Math.round(v * 10) / 10;

/** Drawing helpers bound to one picture's gradient ids. */
function kit(id) {
  const rect = (x, y, w, h, r, attrs = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" ${attrs}/>`;
  const glass = `fill="url(#${id}g)" stroke="url(#${id}e)" stroke-width="2"`;
  const solid = `fill="url(#${id}a)"`;
  return {
    rect, glass, solid, id,
    pane: (x, y, w, h, r = 22) => rect(x, y, w, h, r, glass),
    ink: (x, y, w, h, r = 5, o = 0.3) => rect(x, y, w, h, r, `style="fill:var(--ink)" opacity="${o}"`),
    dot: (x, y, r, attrs = solid) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${attrs}/>`,
    path: (d, attrs = glass) => `<path d="${d}" ${attrs}/>`,
    line: (d, w = 3, o = 1) => `<path d="${d}" fill="none" style="stroke:var(--accent)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
  };
}

const plate = (k, cx, cy, w, h, attrs) => k.path(`M${cx} ${cy - h}L${cx + w} ${cy}L${cx} ${cy + h}L${cx - w} ${cy}Z`, `${attrs} stroke-linejoin="round"`);

/** A vessel drawn from half a profile, mirrored around the centre. */
function vessel(k, half, { fill = 0.5 } = {}) {
  const cx = 400;
  const right = half.map(([x, y]) => [cx + x, y]);
  const left = half.map(([x, y]) => [cx - x, y]).reverse();
  const smooth = (pts) => pts.slice(1).map(([x, y], i) => { const [px, py] = pts[i]; return `C${n(px)} ${n((py + y) / 2)} ${n(x)} ${n((py + y) / 2)} ${n(x)} ${n(y)}`; }).join('');
  const d = `M${right[0]}${smooth(right)}L${left[0]}${smooth(left)}Z`;
  const top = half[0]; const base = half.at(-1);
  const level = top[1] + (base[1] - top[1]) * (1 - fill);
  return `<ellipse cx="400" cy="${base[1] + 6}" rx="${base[0] + 70}" ry="16" style="fill:rgb(var(--shade))" opacity=".22"/>
<clipPath id="${k.id}c"><path d="${d}"/></clipPath>${k.path(d)}
<g clip-path="url(#${k.id}c)"><rect x="100" y="${n(level)}" width="600" height="500" fill="url(#${k.id}a)" opacity=".62"/><ellipse cx="400" cy="${n(level)}" rx="170" ry="9" fill="#fff" opacity=".4"/><rect x="${400 - half[1][0] * 0.72}" y="60" width="16" height="460" rx="8" fill="#fff" opacity=".45"/></g>
${k.path(d, `fill="none" stroke="url(#${k.id}e)" stroke-width="4"`)}
<ellipse cx="400" cy="${top[1]}" rx="${top[0]}" ry="${Math.max(4, top[0] * 0.13)}" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>`;
}

const MOTIFS = {
  layers: (k) => [430, 350].map((y) => plate(k, 400, y, 250, 105, k.glass)).join('') + plate(k, 400, 262, 250, 105, k.solid) + plate(k, 400, 205, 150, 62, k.glass),
  orbit: (k, r) => [230, 160, 90].map((rad, i) => k.dot(400, 280, rad, i ? k.glass : 'fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="3 9"')).join('') + k.dot(400, 280, 42) +
    [230, 230, 160, 160, 230].map((rad, i) => { const a = i * 1.35 + r() * 0.5; return k.dot(400 + rad * Math.cos(a), 280 + rad * Math.sin(a), 15 + r() * 11, i % 2 ? k.solid : k.glass); }).join(''),
  bars: (k, r) => k.pane(130, 90, 540, 390, 30) + k.ink(170, 130, 150, 13) + k.ink(170, 157, 90, 9, 4, 0.18) + [0, 1, 2, 3, 4, 5].map((i) => { const h = 70 + r() * 90 + i * 17; return k.rect(178 + i * 78, 440 - h, 50, h, 12, i === 5 ? k.solid : k.glass); }).join(''),
  flow: (k) => k.line('M230 280H330M470 280C520 280 500 150 570 150M470 280H570M470 280C520 280 500 410 570 410', 4, 0.8) + k.pane(110, 225, 130, 110, 26) + k.dot(175, 280, 24) + k.rect(320, 200, 160, 160, 34, k.solid) + k.line('M365 280l24 24 46-50', 0) + `<path d="M366 281l25 25 46-52" fill="none" style="stroke:var(--on-fill)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` + [150, 280, 410].map((y) => k.pane(560, y - 42, 150, 84, 22) + k.ink(585, y - 14, 90, 10) + k.ink(585, y + 7, 56, 8, 4, 0.18)).join(''),
  window: (k) => k.pane(110, 80, 580, 400, 28) + [0, 1, 2].map((i) => k.dot(148 + i * 26, 114, 7, 'fill="#fff" fill-opacity=".75"')).join('') + `<path d="M110 146H690" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>` + k.pane(140, 176, 140, 274, 18) + [200, 236, 272, 308].map((y, i) => k.ink(162, y, i % 2 ? 66 : 92, 10, 5, i ? 0.2 : 0.4)).join('') + k.rect(306, 176, 354, 130, 18, k.solid) + k.line('M330 280C380 250 410 270 450 232S560 224 634 196', 0) + `<path d="M330 276C380 250 410 270 450 232S560 224 634 200" fill="none" style="stroke:var(--on-fill)" stroke-width="6" stroke-linecap="round"/>` + k.pane(306, 326, 166, 124, 18) + k.pane(494, 326, 166, 124, 18) + k.ink(328, 352, 84, 10) + k.ink(516, 352, 60, 10),
  phone: (k) => k.pane(285, 40, 230, 480, 44) + k.pane(303, 60, 194, 440, 30) + k.ink(365, 74, 70, 10, 5, 0.4) + k.rect(321, 108, 158, 150, 22, k.solid) + [282, 346, 410].map((y) => k.pane(321, y, 158, 50, 16) + k.dot(346, y + 25, 12) + k.ink(368, y + 14, 80, 8) + k.ink(368, y + 29, 50, 7, 3, 0.18)).join(''),
  servers: (k) => [110, 230, 350].map((y, i) => k.pane(190, y, 420, 100, 24) + k.dot(236, y + 50, 13, i === 1 ? k.solid : 'fill="#fff" fill-opacity=".8"') + k.ink(272, y + 44, 120, 12, 6) + [0, 1, 2, 3, 4].map((j) => k.rect(440 + j * 28, y + 30, 13, 40, 6, j <= i + 1 ? k.solid : 'fill="#fff" fill-opacity=".45"')).join('')).join(''),
  chat: (k) => k.path('M150 110H520a30 30 0 0 1 30 30V240a30 30 0 0 1-30 30H250l-56 48v-48H150a30 30 0 0 1-30-30V140a30 30 0 0 1 30-30Z') + k.ink(160, 158, 270, 13) + k.ink(160, 186, 330, 13, 6, 0.2) + k.ink(160, 214, 190, 13, 6, 0.2) + k.path('M330 330H650a30 30 0 0 1 30 30v70a30 30 0 0 1-30 30h-20v42l-50-42H330a30 30 0 0 1-30-30v-70a30 30 0 0 1 30-30Z', k.solid) + [430, 490, 550].map((x) => `<circle cx="${x}" cy="395" r="13" style="fill:var(--on-fill)"/>`).join(''),
  puzzle: (k) => k.pane(200, 90, 185, 185, 34) + k.rect(415, 90, 185, 185, 34, k.solid) + k.rect(200, 305, 185, 185, 34, k.solid) + k.pane(415, 305, 185, 185, 34) + k.dot(400, 182, 34, k.glass) + k.dot(292, 290, 34, k.glass) + k.dot(508, 290, 34, k.glass) + k.dot(400, 397, 34, k.glass),
  landscape: (k, r) => { const s = r() * 260; return k.dot(230 + s, 210, 105) + k.path(`M-20 400C140 ${300 + s / 5} 300 330 440 380S700 ${270 + s / 4} 830 340V600H-20Z`) + k.path(`M-20 470C180 400 340 ${450 - s / 6} 500 470S720 400 830 440V600H-20Z`, k.solid) + k.path('M240 540H560M300 520H500', 'stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" fill="none"'); },
  dome: (k) => k.dot(620, 130, 48) + k.path('M-20 440C200 400 600 400 820 440V600H-20Z', k.solid) + k.path('M190 440A210 210 0 0 1 610 440Z') + k.path('M400 230V440M190 440C250 330 330 260 400 230C470 260 550 330 610 440M250 340H550M205 400H595', 'fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3"') + k.path('M362 440V372a38 38 0 0 1 76 0V440Z', k.solid),
  bath: (k) => k.path('M200 300H600C600 420 560 480 400 480S200 420 200 300Z') + `<ellipse cx="400" cy="300" rx="200" ry="34" fill="url(#${k.id}a)" stroke="#fff" stroke-width="4" stroke-opacity=".7"/>` + k.line('M330 230c-26-34 26-54 0-92M400 220c-28-40 28-60 0-104M470 230c-26-34 26-54 0-92', 8, 0.65),
  table: (k) => k.dot(400, 290, 190, k.glass) + k.dot(400, 290, 130, k.glass) + k.dot(372, 270, 52) + k.dot(452, 318, 34) + k.path('M400 210C460 200 490 240 486 262C440 262 404 248 400 210Z', 'style="fill:var(--accent)" opacity=".55"') + k.line('M130 170V410M110 170V230a20 20 0 0 0 40 0V170M670 170V410M670 170c36 20 36 90 0 110', 7, 0.7),
  signal: (k, r) => Array.from({ length: 15 }, (_, i) => { const h = 70 + Math.sin(i / 14 * Math.PI) * 250 * (0.55 + r() * 0.45); return k.rect(120 + i * 38, 280 - h / 2, 24, h, 12, i % 3 === 1 ? k.solid : k.glass); }).join(''),
  ticket: (k) => `<g transform="rotate(-9 400 280)">${k.path('M130 180H670a20 20 0 0 1 20 20v44a36 36 0 0 0 0 72v44a20 20 0 0 1-20 20H130a20 20 0 0 1-20-20v-44a36 36 0 0 0 0-72v-44a20 20 0 0 1 20-20Z')}${k.rect(160, 215, 270, 130, 16, k.solid)}${k.ink(470, 222, 150, 16)}${k.ink(470, 254, 110, 11, 5, 0.2)}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => k.ink(470 + i * 20, 296, i % 3 ? 7 : 12, 46, 2, 0.45)).join('')}</g>`,
  stage: (k) => k.path('M250 60L100 480H400Z') + k.path('M550 60L400 480H700Z') + k.path('M400 50L270 480H530Z', `${k.solid} opacity=".55"`) + k.rect(130, 450, 540, 44, 14, k.solid) + k.dot(400, 330, 30, k.glass) + k.path('M345 450v-26a55 55 0 0 1 110 0v26Z'),
  vase: (k) => vessel(k, [[52, 90], [40, 160], [118, 330], [70, 470]], { fill: 0.42 }) ,
  carafe: (k) => vessel(k, [[58, 80], [36, 190], [120, 380], [104, 480]], { fill: 0.5 }),
  tumbler: (k) => vessel(k, [[104, 170], [102, 260], [94, 380], [82, 470]], { fill: 0.55 }),
  bowl: (k) => vessel(k, [[190, 250], [182, 310], [130, 400], [60, 450]], { fill: 0.4 }),
  bottle: (k) => vessel(k, [[28, 60], [28, 170], [84, 250], [84, 480]], { fill: 0.62 }),
  lamp: (k) => `<path d="M400 0V120" style="stroke:var(--ink)" stroke-width="4"/>` + k.dot(400, 330, 210, `fill="url(#${k.id}h)"`) + vessel(k, [[30, 120], [60, 190], [150, 330], [128, 420]], { fill: 0.7 }) + k.dot(400, 350, 34, 'fill="#fff" opacity=".9"')
};

export const motifNames = Object.keys(MOTIFS);

export function art(motif, { seed = motif, bare = false, label = '' } = {}) {
  if (!MOTIFS[motif]) throw new Error(`Unknown art "${motif}". Choose from: ${motifNames.join(', ')}`);
  count += 1;
  const id = `a${count}`;
  const r = seeded(seed);
  const cx = n(120 + r() * 560); const cy = n(80 + r() * 380); const tall = r() > 0.5;
  const stop = (o, colour, a = 1) => `<stop offset="${o}" style="stop-color:${colour}" stop-opacity="${a}"/>`;
  const ground = bare ? '' : `<rect width="800" height="560" fill="url(#${id}b)"/><circle cx="${cx}" cy="${cy}" r="${n(150 + r() * 90)}" style="fill:var(--s4)" opacity=".75"/>${tall ? `<rect x="${n(800 - cx - 60)}" y="-20" width="120" height="600" style="fill:var(--s1)" opacity=".35"/>` : `<ellipse cx="${n(800 - cx)}" cy="560" rx="340" ry="130" style="fill:var(--s1)" opacity=".4"/>`}`;
  return `<svg viewBox="0 0 800 560" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">${stop(0, 'var(--s2)')}${stop(1, 'var(--s3)')}</linearGradient>
<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1">${stop(0, 'color-mix(in oklab,var(--fill) 72%,white)')}${stop(1, 'var(--fill)')}</linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">${stop(0, '#fff', 0.66)}${stop(1, '#fff', 0.14)}</linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1">${stop(0, '#fff', 0.95)}${stop(1, '#fff', 0.25)}</linearGradient>
<radialGradient id="${id}h">${stop(0, '#fff', 0.7)}${stop(1, '#fff', 0)}</radialGradient></defs>${ground}${MOTIFS[motif](kit(id), r)}</svg>`;
}
