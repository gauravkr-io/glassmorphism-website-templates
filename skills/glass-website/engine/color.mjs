/**
 * Colour maths: OKLCH conversion, WCAG contrast and a palette generator that
 * turns one brand colour into a full light and dark token set.
 */

const clamp01 = (value) => Math.min(1, Math.max(0, value));

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`"${hex}" is not a hex colour`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

export function rgbToHex(rgb) {
  return `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;
}

const toLinear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toGamma = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

function oklchToLinear({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S
  ];
}

/** Lowers chroma until the colour fits in sRGB, which keeps the hue true. */
export function oklch(l, c, h) {
  let chroma = c;
  for (let i = 0; i < 40; i += 1) {
    const linear = oklchToLinear({ l, c: chroma, h });
    if (linear.every((v) => v >= -0.0005 && v <= 1.0005)) return rgbToHex(linear.map((v) => toGamma(clamp01(v))));
    chroma *= 0.93;
  }
  return rgbToHex(oklchToLinear({ l, c: 0, h }).map((v) => toGamma(clamp01(v))));
}

export function luminance(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const composite = (top, alpha, under) => top.map((c, i) => c * alpha + under[i] * (1 - alpha));

/** Moves a colour's lightness until it reads on every background given. */
function untilReadable(start, backgrounds, target, step) {
  let { l, c, h } = start;
  for (let i = 0; i < 120; i += 1) {
    const hex = oklch(l, c, h);
    const worst = Math.min(...backgrounds.map((bg) => contrast(hexToRgb(hex), hexToRgb(bg))));
    if (worst >= target || l <= 0.02 || l >= 0.995) return hex;
    l = Math.min(1, Math.max(0, l + step));
  }
  return oklch(l, c, h);
}

/**
 * Builds light and dark tokens from one brand colour. `spread` is how far the
 * scene hues wander from the brand hue: 20 is quiet, 60 is lively.
 */
export function paletteFrom(hex, { spread = 45 } = {}) {
  const brand = hexToOklch(hex);
  const chroma = Math.max(0.03, Math.min(brand.c, 0.2));
  const muted = brand.c < 0.03 ? 0.15 : 1;
  const { h } = brand;
  const lightScene = {
    bg: oklch(0.93, 0.03 * muted, h),
    s1: oklch(0.97, 0.02 * muted, h - spread),
    s2: oklch(0.87, 0.075 * muted, h - spread / 2),
    s3: oklch(0.82, 0.1 * muted, h),
    s4: oklch(0.85, 0.09 * muted, h + spread)
  };
  const darkScene = {
    bg: oklch(0.17, 0.04 * muted, h),
    s1: oklch(0.22, 0.06 * muted, h - spread),
    s2: oklch(0.3, 0.1 * muted, h - spread / 2),
    s3: oklch(0.36, 0.13 * muted, h),
    s4: oklch(0.33, 0.12 * muted, h + spread)
  };
  const lightBgs = Object.values(lightScene);
  const darkBgs = Object.values(darkScene);
  return {
    light: {
      ...lightScene,
      ink: oklch(0.2, 0.05 * muted, h),
      soft: untilReadable({ l: 0.42, c: 0.05 * muted, h }, lightBgs, 4.9, -0.01),
      accent: untilReadable({ l: Math.min(brand.l, 0.55), c: chroma, h }, lightBgs, 4.7, -0.01),
      fill: untilReadable({ l: brand.l, c: brand.c, h }, ['#ffffff'], 4.7, -0.01),
      onFill: '#ffffff',
      glass: '#ffffff',
      shade: oklch(0.4, 0.12 * muted, h)
    },
    dark: {
      ...darkScene,
      ink: oklch(0.97, 0.012 * muted, h),
      soft: untilReadable({ l: 0.8, c: 0.035 * muted, h }, darkBgs, 4.9, 0.01),
      accent: untilReadable({ l: Math.max(brand.l, 0.76), c: chroma * 0.8, h }, darkBgs, 4.9, 0.01),
      fill: oklch(0.83, Math.min(chroma, 0.14), h),
      onFill: oklch(0.17, 0.04 * muted, h),
      glass: oklch(0.3, 0.05 * muted, h),
      shade: oklch(0.08, 0.03 * muted, h)
    }
  };
}
