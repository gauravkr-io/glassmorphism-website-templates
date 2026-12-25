/* Live design panel. Only added by "glasscraft studio", never to a normal build. */
const root = document.documentElement;
const start = { style: root.dataset.style, material: root.dataset.material, backdrop: root.dataset.backdrop, nav: root.dataset.nav, top: NAV.top, scrolled: NAV.scrolled, glass: null, blur: null, radius: null, brand: '' };
let state = { ...start };
try { state = { ...start, ...JSON.parse(sessionStorage.getItem('gc-studio')) }; } catch { /* first visit */ }

const css = `
#gcs{position:fixed;left:1rem;bottom:1rem;z-index:80;width:19rem;max-height:calc(100vh - 2rem);overflow:auto;padding:1rem;border-radius:16px;background:#14151a;color:#f3f3f5;font:500 14px/1.4 system-ui,sans-serif;box-shadow:0 30px 70px -20px #000a;display:grid;gap:.8rem}
#gcs[data-shut]{width:auto;padding:.4rem}#gcs[data-shut]>:not(header){display:none}
#gcs header{display:flex;justify-content:space-between;align-items:center;gap:1rem;font-weight:700}
#gcs button,#gcs select{min-height:2.4rem;border:1px solid #ffffff2e;border-radius:9px;background:#24262e;color:inherit;font:inherit;padding:.3rem .7rem;cursor:pointer}
#gcs button[aria-pressed=true]{background:#f3f3f5;color:#14151a}
#gcs .s{display:grid;grid-template-columns:repeat(4,1fr);gap:.35rem}#gcs .s button{padding:.2rem}
#gcs label{display:grid;grid-template-columns:6.4rem 1fr 2.6rem;gap:.6rem;align-items:center}#gcs label select{grid-column:2/4}
#gcs input[type=range]{width:100%;accent-color:#fff}#gcs input[type=color]{width:100%;height:2.2rem;grid-column:2/4;border:0;background:none;padding:0}
#gcs .r{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}#gcs :focus-visible{outline-color:#fff}
@media(max-width:62rem){#gcs{bottom:6rem}}`;
/** Layout changes and saving need the local server, so a plain file hides them. */
function live() { return location.protocol === 'http:'; }
const send = (path, body) => fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const pane = document.createElement('aside');
pane.id = 'gcs';
pane.setAttribute('aria-label', 'Design studio');
const options = (list) => list.map((x) => `<option>${x}</option>`).join('');
const slider = (key, label, max, step) => `<label>${label}<input type="range" data-k="${key}" min="0" max="${max}" step="${step}"><output></output></label>`;
pane.innerHTML = `<style>${css}</style><header><span>Studio</span><button type="button" data-do="shut">Hide</button></header>
${live() ? `<label>Layout<select data-layout>${ABOUT.layouts.map(([name, label]) => `<option value="${name}"${name === ABOUT.current ? ' selected' : ''}>${label}</option>`).join('')}</select></label>` : ''}<div class="s">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" data-style-name="${k}">${p.label}</button>`).join('')}</div>
<label>Material<select data-k="material">${options(CHOICES.MATERIALS)}</select></label>
<label>Backdrop<select data-k="backdrop">${options(CHOICES.BACKDROPS)}</select></label>
<label>Navigation<select data-k="nav">${options(CHOICES.NAV_SHAPES)}</select></label>
${slider('top', 'Nav at top', 1, 0.01)}${slider('scrolled', 'Nav scrolled', 1, 0.01)}${slider('glass', 'Glass', 1, 0.01)}${slider('blur', 'Blur', 40, 1)}${slider('radius', 'Corners', 48, 1)}
<label>Brand colour<input type="color" data-k="brand" value="#4f2fe0"></label>
<div class="r"><button type="button" data-do="theme">Light or dark</button><button type="button" data-do="mix">Surprise me</button><button type="button" data-do="reset">Reset</button><button type="button" data-do="copy">Copy design</button></div>${live() ? '<button type="button" data-do="save">Save to my site</button>' : ''}`;
document.body.append(pane);

const sheet = document.createElement('style');
document.head.append(sheet);
const px = (v) => parseFloat(getComputedStyle(root).getPropertyValue(v));

function apply() {
  Object.assign(root.dataset, { style: state.style, material: state.material, backdrop: state.backdrop, nav: state.nav });
  root.toggleAttribute('data-italic', ABOUT.italic.includes(state.style));
  const shared = [`--nav-top:${state.top}`, `--nav-scrolled:${state.scrolled}`];
  if (state.glass != null) shared.push(`--glass-a:${state.glass}`);
  if (state.blur != null) shared.push(`--blur:${state.blur}px`);
  if (state.radius != null) shared.push(`--r:${state.radius}px`, `--r-btn:${state.radius >= 18 ? 999 : Math.min(10, state.radius)}px`, `--r-nav:${state.radius >= 18 ? 999 : state.radius}px`);
  let text = `:root[data-style][data-theme][data-nav]{${shared.join(';')}}`;
  if (state.brand) {
    const p = paletteFrom(state.brand);
    for (const mode of ['light', 'dark']) {
      const t = p[mode];
      const rgb = (h) => hexToRgb(h).join(' ');
      text += `:root[data-style][data-nav][data-theme="${mode}"]{--bg:${t.bg};--s1:${t.s1};--s2:${t.s2};--s3:${t.s3};--s4:${t.s4};--ink:${t.ink};--soft:${t.soft};--accent:${t.accent};--fill:${t.fill};--on-fill:${t.onFill};--glass:${rgb(t.glass)};--shade:${rgb(t.shade)}}`;
    }
  }
  sheet.textContent = text;
  const live = { glass: px('--glass-a'), blur: px('--blur'), radius: px('--r') };
  pane.querySelectorAll('[data-k]').forEach((el) => {
    const v = el.dataset.k === 'brand' ? state.brand || (state.style === 'mine' && ABOUT.design.brand) || '' : state[el.dataset.k] ?? live[el.dataset.k];
    if (v !== '' && v != null) el.value = v;
    const out = el.parentNode.querySelector('output');
    if (out) out.textContent = el.max > 1 ? `${el.value}px` : `${Math.round(el.value * 100)}%`;
  });
  pane.querySelectorAll('[data-style-name]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.styleName === state.style)));
  try { sessionStorage.setItem('gc-studio', JSON.stringify(state)); } catch { /* private window */ }
}

/** What site.json needs to look like this. "Yours" keeps any settings not touched here. */
function result() {
  const design = state.style === 'mine' ? { ...ABOUT.design } : { style: state.style };
  if (state.material !== PRESETS[state.style].material) design.material = state.material;
  if (state.backdrop !== PRESETS[state.style].backdrop) design.backdrop = state.backdrop;
  if (state.brand) design.brand = state.brand;
  if (state.glass != null) design.glassOpacity = state.glass;
  if (state.blur != null) design.blur = state.blur;
  if (state.radius != null) design.radius = state.radius;
  return { design, nav: { shape: state.nav, opacity: { top: state.top, scrolled: state.scrolled } } };
}

pane.addEventListener('change', async (e) => {
  if (!e.target.matches('[data-layout]')) return;
  if ((await send('/__studio/layout', { layout: e.target.value })).ok) { sessionStorage.removeItem('gc-studio'); location.reload(); }
});
const pick = (list) => list[Math.floor(Math.random() * list.length)];
function useStyle(name) { const p = PRESETS[name]; state = { ...state, style: name, material: p.material, backdrop: p.backdrop, nav: p.nav, glass: null, blur: null, radius: null, brand: '' }; }

pane.addEventListener('input', (e) => {
  const key = e.target.dataset.k;
  if (!key) return;
  state[key] = e.target.type === 'range' ? Number(e.target.value) : e.target.value;
  apply();
});
pane.addEventListener('click', async (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.styleName) useStyle(button.dataset.styleName);
  const action = button.dataset.do;
  if (action === 'shut') { button.textContent = pane.toggleAttribute('data-shut') ? 'Show' : 'Hide'; return; }
  if (action === 'theme') { window.glasscraft.set({ theme: root.dataset.theme === 'dark' ? 'light' : 'dark' }); }
  if (action === 'reset') state = { ...start };
  if (action === 'mix') {
    useStyle(pick(Object.keys(PRESETS)));
    Object.assign(state, { material: pick(CHOICES.MATERIALS), backdrop: pick(CHOICES.BACKDROPS), nav: pick(CHOICES.NAV_SHAPES), brand: oklch(0.45 + Math.random() * 0.25, 0.08 + Math.random() * 0.14, Math.random() * 360) });
  }
  if (action === 'save') {
    const answer = await send('/__studio/save', result());
    button.textContent = answer.ok ? 'Saved' : 'Could not save. See the terminal';
    if (answer.ok) { sessionStorage.removeItem('gc-studio'); setTimeout(() => location.reload(), 700); }
    return;
  }
  if (action === 'copy') {
    const text = JSON.stringify(result(), null, 2);
    try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { window.prompt('Copy this into site.json', text); }
    setTimeout(() => { button.textContent = 'Copy design'; }, 1500);
    return;
  }
  apply();
});
apply();
