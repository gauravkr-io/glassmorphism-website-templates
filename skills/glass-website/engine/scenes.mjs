/**
 * Drawn scenes for backdrops that need more than CSS shapes. They use scene
 * tokens and close mixes of them, which keeps text on top of them readable.
 */
import { seeded } from './art.mjs';

const n = (v) => Math.round(v * 10) / 10;
const mix = (a, b, p) => `color-mix(in oklab,var(--${a}) ${p}%,var(--${b}))`;
const svg = (name, body) => `<svg class="scene__svg" data-scene="${name}" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const stop = (at, colour, o = 1) => `<stop offset="${at}" style="stop-color:${colour}" stop-opacity="${o}"/>`;
const linear = (id, stops, v = '0 0 0 1') => { const [x1, y1, x2, y2] = v.split(' '); return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>`; };
/** A lit sphere with a soft contact shadow. */
const ball = (id, cx, cy, r) => `<ellipse cx="${n(cx + r * 0.25)}" cy="${n(cy + r * 1.02)}" rx="${n(r * 1.05)}" ry="${n(r * 0.2)}" style="fill:rgb(var(--shade))" opacity=".16"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;

/** Branches drawn by halving, for the trees beside the lake. */
function tree(r, x, y, size) {
  const limbs = []; const crown = [];
  (function grow(px, py, angle, length, width, depth) {
    const qx = px + Math.cos(angle) * length; const qy = py + Math.sin(angle) * length;
    limbs.push(`<path d="M${n(px)} ${n(py)}L${n(qx)} ${n(qy)}" stroke-width="${n(width)}"/>`);
    if (depth === 0) { crown.push(`<ellipse cx="${n(qx)}" cy="${n(qy)}" rx="${n(size * 0.17)}" ry="${n(size * 0.1)}"/>`); return; }
    grow(qx, qy, angle - 0.3 - r() * 0.3, length * 0.74, width * 0.62, depth - 1);
    grow(qx, qy, angle + 0.25 + r() * 0.3, length * 0.74, width * 0.62, depth - 1);
  })(x, y, -Math.PI / 2, size * 0.36, size * 0.05, 4);
  return `<g fill="none" stroke-linecap="round" style="stroke:${mix('s3', 's2', 65)}">${limbs.join('')}</g><g style="fill:${mix('s2', 's3', 70)}" opacity=".62">${crown.join('')}</g>`;
}

const SCENES = {
  ribbon: () => svg('ribbon', `<defs>${linear('sc-r1', stop(0, 'var(--s2)') + stop(1, mix('s2', 's1', 60)), '0 0 1 1')}${linear('sc-r2', stop(0, 'var(--s3)') + stop(0.5, 'var(--s4)') + stop(1, 'var(--s2)'), '0 0 1 1')}<filter id="sc-rs" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="26" stdDeviation="26" flood-color="#000" flood-opacity=".14"/></filter></defs>
<circle cx="120" cy="140" r="420" fill="url(#sc-r1)" filter="url(#sc-rs)"/><path d="M1000 -60C700 160 780 420 1010 640S1180 1000 1040 1100H1300C1420 900 1330 700 1130 520S930 180 1230 -60Z" fill="url(#sc-r1)" filter="url(#sc-rs)"/><circle cx="1500" cy="930" r="360" fill="url(#sc-r2)" filter="url(#sc-rs)"/><path d="M-40 820C160 700 360 760 460 900S640 1060 700 1060H-40Z" fill="url(#sc-r2)" opacity=".8"/>`),
  lake() {
    const r = seeded('lake');
    return svg('lake', `<defs>${linear('sc-l1', stop(0, 'var(--s3)') + stop(0.45, 'var(--s2)') + stop(0.62, 'var(--s4)'))}${linear('sc-l2', stop(0, mix('s4', 's2', 50)) + stop(1, 'var(--s3)'))}${linear('sc-l3', stop(0, 'var(--s3)') + stop(1, mix('s2', 's3', 60)))}<radialGradient id="sc-l4" cx=".36" cy=".3">${stop(0, 'var(--lit)')}${stop(1, mix('s2', 's3', 60))}</radialGradient></defs>
<rect width="1600" height="1000" fill="url(#sc-l1)"/><circle cx="1130" cy="330" r="90" style="fill:var(--s1)" opacity=".8"/><path d="M0 600L190 430L330 540L520 380L760 600Z" fill="url(#sc-l3)" opacity=".7"/><path d="M820 600L1080 420L1240 520L1420 340L1600 500V600Z" fill="url(#sc-l3)" opacity=".85"/><rect y="596" width="1600" height="404" fill="url(#sc-l2)"/>
<g stroke-linecap="round" style="stroke:var(--s1)" opacity=".5">${Array.from({ length: 26 }, () => { const x = r() * 1500; const y = 620 + r() * 360; return `<path d="M${n(x)} ${n(y)}h${n(40 + r() * 190)}" stroke-width="${n(1.5 + r() * 3)}"/>`; }).join('')}</g>
${tree(r, 170, 760, 420)}${tree(r, 1430, 740, 360)}<ellipse cx="180" cy="790" rx="330" ry="66" fill="url(#sc-l3)"/><ellipse cx="1450" cy="780" rx="300" ry="70" fill="url(#sc-l3)"/>${ball('sc-l4', 420, 770, 62)}${ball('sc-l4', 1170, 800, 46)}${ball('sc-l4', 1090, 840, 24)}`);
  },
  reef() {
    const r = seeded('reef');
    const coral = (x, y, h, tone) => `<g fill="none" stroke-linecap="round" style="stroke:var(--${tone})">${Array.from({ length: 7 }, (_, i) => { const lean = (i - 3) * h * 0.14; const top = h * (0.6 + r() * 0.4); return `<path d="M${n(x)} ${y}q${n(lean * 0.3)} ${n(-top * 0.5)} ${n(lean)} ${n(-top)}m0 ${n(top * 0.38)}q${n(h * 0.02)} ${n(-h * 0.13)} ${n(h * 0.1)} ${n(-h * 0.17)}" stroke-width="${n(h * 0.085)}"/>`; }).join('')}</g>`;
    return svg('reef', `<defs>${linear('sc-e1', stop(0, 'var(--s2)') + stop(0.5, 'var(--bg)') + stop(1, 'var(--s1)'))}${linear('sc-e2', stop(0, 'var(--s1)', 0.75) + stop(1, 'var(--s2)', 0))}<radialGradient id="sc-e3" cx=".34" cy=".3">${stop(0, 'var(--s1)', 0.1)}${stop(0.8, 'var(--s2)', 0.5)}${stop(1, 'var(--s2)')}</radialGradient></defs>
<rect width="1600" height="1000" fill="url(#sc-e1)"/><g opacity=".55">${[[900, 120], [1060, 70], [1210, 150], [1400, 90], [1540, 120]].map(([x, w]) => `<path d="M${x} -20H${x + w}L${x - 420 + w * 2.4} 900H${x - 520}Z" fill="url(#sc-e2)"/>`).join('')}</g>
<path d="M0 860C260 780 520 900 820 850S1380 760 1600 800V1000H0Z" style="fill:${mix('s3', 'bg', 60)}"/>${coral(1480, 1000, 420, 's4')}${coral(1290, 1010, 300, 's3')}${coral(1130, 1010, 220, 's4')}${coral(130, 1010, 260, 's3')}${coral(300, 1010, 170, 's4')}
${Array.from({ length: 22 }, () => { const x = 60 + r() * 1480; const y = 80 + r() * 740; const s = 5 + r() * r() * 34; return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(s)}" fill="url(#sc-e3)" stroke="#fff" stroke-opacity=".35"/>`; }).join('')}`);
  },
  plume() {
    const frond = (x, y, turn, size, count) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M0 0C120 -30 260 -30 420 20" fill="none" style="stroke:var(--s2)" stroke-width="7"/>${Array.from({ length: count }, (_, i) => { const t = i / (count - 1); const px = 20 + t * 390; const py = -Math.sin(t * Math.PI) * 26 + t * 18; const long = 90 + Math.sin(t * Math.PI) * 170; return [1, -0.8].map((side) => `<path d="M${n(px)} ${n(py)}q${n(20 + t * 60)} ${n(side * long * 0.35)} ${n(30 + t * 90)} ${n(side * long)}q${n(-34 - t * 20)} ${n(-side * long * 0.4)} ${n(-30 - t * 90)} ${n(-side * long)}Z"/>`).join(''); }).join('')}</g>`;
    return svg('plume', `<defs>${linear('sc-u1', stop(0, 'var(--s2)') + stop(1, mix('s2', 'bg', 62)), '0 0 1 1')}${linear('sc-u2', stop(0, mix('bg', 's1', 70)) + stop(0.5, 'var(--bg)') + stop(1, mix('bg', 's3', 88)), '0 0 1 1')}<filter id="sc-us" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="10" dy="22" stdDeviation="18" flood-color="#000" flood-opacity=".15"/></filter><filter id="sc-uf" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="7" dy="10" stdDeviation="6" flood-color="#000" flood-opacity=".14"/></filter></defs>
<rect width="1600" height="1000" fill="url(#sc-u2)"/><circle cx="250" cy="20" r="380" fill="url(#sc-u1)" filter="url(#sc-us)"/><circle cx="1390" cy="930" r="410" fill="url(#sc-u1)" filter="url(#sc-us)"/><g filter="url(#sc-uf)" style="fill:var(--s1)">${frond(-40, 90, 4, 1.35, 17)}${frond(-60, 330, -34, 0.62, 11)}</g>`);
  },
  objects() {
    const r = seeded('objects');
    return svg('objects', `<defs><radialGradient id="sc-o1" cx=".35" cy=".3">${stop(0, 'var(--lit)')}${stop(0.7, 'var(--s2)')}${stop(1, mix('s2', 'bg', 60))}</radialGradient><radialGradient id="sc-o2" cx=".35" cy=".3">${stop(0, 'var(--s4)')}${stop(1, 'var(--s3)')}</radialGradient>${linear('sc-o3', stop(0, 'var(--s4)') + stop(1, 'var(--s3)'))}</defs>
<rect width="1600" height="1000" style="fill:var(--bg)"/><path d="M-20 1000L700 -20H1180L420 1020Z" style="fill:var(--s1)" opacity=".5"/>${ball('sc-o1', 1440, 250, 96)}${ball('sc-o1', 120, 300, 54)}${ball('sc-o2', 1330, 760, 62)}${ball('sc-o1', 620, 880, 80)}
<g fill="none" stroke="url(#sc-o3)" stroke-width="30" stroke-linecap="round"><path d="M880 150q38-62 76 0t76 0 60 34"/><path d="M250 800H140a42 42 0 0 0 0 84H260"/></g><g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"><path d="M884 140q36-52 70 0"/><path d="M240 790H142"/></g>
${Array.from({ length: 34 }, (_, i) => { const a = i < 17; return `<circle cx="${n((a ? 230 : 1380) + r() * 230)}" cy="${n((a ? 330 : 830) + r() * 130)}" r="${n(3 + r() * 7)}" fill="url(#sc-o1)" stroke-width="1" style="stroke:${mix('s2', 'ink', 78)}"/>`; }).join('')}`);
  },
  plinth() {
    const r = seeded('plinth');
    const speck = (x, y, w, h, count) => Array.from({ length: count }, () => `<ellipse cx="${n(x + r() * w)}" cy="${n(y + r() * h)}" rx="${n(2 + r() * 7)}" ry="${n(1.5 + r() * 4)}"/>`).join('');
    return svg('plinth', `<defs>${linear('sc-p1', stop(0, 'var(--s4)') + stop(0.6, 'var(--bg)') + stop(1, 'var(--s1)'))}${linear('sc-p2', stop(0, 'var(--s1)') + stop(1, 'var(--s2)'))}<radialGradient id="sc-p3" cx=".34" cy=".28">${stop(0, 'var(--lit)')}${stop(0.55, 'var(--s3)')}${stop(1, mix('s3', 's2', 60))}</radialGradient><clipPath id="sc-p4"><path d="M1180 900C1190 700 1320 600 1450 640S1640 760 1640 900Z"/></clipPath></defs>
<rect width="1600" height="1000" fill="url(#sc-p1)"/><path d="M900 -20H1300L760 780H240Z" style="fill:var(--s1)" opacity=".42"/><path d="M-40 800C60 640 230 620 330 700S440 800 460 820Z" fill="url(#sc-p2)"/><path d="M1180 900C1190 700 1320 600 1450 640S1640 760 1640 900Z" fill="url(#sc-p2)"/><g clip-path="url(#sc-p4)" style="fill:var(--s2)">${speck(1190, 640, 420, 260, 80)}</g>
<path d="M-20 830C400 780 1100 800 1620 780V1010H-20Z" style="fill:var(--s1)"/><g fill="none" stroke-linecap="round"><path d="M1270 830V560a150 150 0 0 1 300 0" style="stroke:var(--s3)" stroke-width="22"/><path d="M1264 820V560a156 156 0 0 1 300-40" stroke="#fff" stroke-opacity=".55" stroke-width="5"/><path d="M-30 760C70 660 180 690 210 860" style="stroke:var(--s3)" stroke-width="16"/></g>${ball('sc-p3', 1390, 800, 104)}${ball('sc-p3', 90, 900, 130)}${ball('sc-p3', 420, 250, 44)}`);
  }
};

export const sceneNames = Object.keys(SCENES);
export const scene = (name) => SCENES[name]?.() ?? '';
