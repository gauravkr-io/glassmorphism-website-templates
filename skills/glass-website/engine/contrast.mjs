import { hexToRgb, contrast, composite } from './color.mjs';

const SCENE = ['bg', 's1', 's2', 's3', 's4'];
const TEXT = { ink: 4.5, soft: 4.5, accent: 4.5 };

/**
 * Tests every text colour against every scene colour, both bare and through the
 * glass. Navigation and glass opacity can be set to anything, so text has to
 * pass at both ends of the range. Values between the two ends then pass too.
 */
export function styleContrast(style) {
  const results = [];
  for (const theme of ['light', 'dark']) {
    const t = style[theme];
    for (const [token, needed] of Object.entries(TEXT)) {
      for (const scene of SCENE) {
        const under = hexToRgb(t[scene]);
        for (const alpha of [0, style.glassAlpha[theme], 1]) {
          const surface = composite(hexToRgb(t.glass), alpha, under);
          results.push({ theme, token, on: scene, alpha, needed, ratio: contrast(hexToRgb(t[token]), surface) });
        }
      }
    }
    results.push({ theme, token: 'onFill', on: 'fill', alpha: 1, needed: 4.5, ratio: contrast(hexToRgb(t.onFill), hexToRgb(t.fill)) });
  }
  return results;
}
