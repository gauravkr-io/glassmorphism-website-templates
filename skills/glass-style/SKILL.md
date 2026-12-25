---
name: glass-style
description: Create a new glass style or brand palette for a glasscraft website, including light and dark colours, material, backdrop, type and corners. Use when none of the built-in glass styles fit, when matching an existing brand or reference image, or when someone asks for a new glass look.
---

# Glass style

A style is one JSON file. This skill makes one that is distinct, works in both themes and passes contrast checks. The toolkit is the `glass-website` skill, in the folder beside this one, so `../glass-website` below is relative to this skill's folder. Stay in the person's project and run the builder by its full path, `node <that folder>/scripts/glasscraft.mjs`, written here as `glasscraft`.

## Steps

1. **Describe the light in one sentence.** For example, "late sun through a dirty greenhouse". Every choice below should agree with it.
2. **Get a starting palette.** `glasscraft palette "#c4521c" --spread 35` prints both themes. If you have a reference image, look at it and take the colour of the light, not the most saturated pixel.
3. **Adjust by hand.** Generated palettes are correct but polite. Push one scene colour somewhere unexpected, usually `s4`.
4. **Choose material, backdrop and navigation** from the lists in `../glass-website/references/config.md`.
5. **Write the file** to `<site>/styles/<name>.json` for one site, or `../glass-website/styles/<name>.json` for every site. Copy the closest built-in style and change every value on purpose.
6. **Test it.** Set `"design": { "style": "<name>" }`, then run `glasscraft check <site>`. Fix each contrast error by moving the scene colour first and the text colour second, so the text stays consistent.
7. **Look at both themes** with real content at desktop and phone size.

## Fields

```json
{
  "name": "greenhouse", "label": "Greenhouse",
  "blurb": "One sentence on the look.", "bestFor": "Who should use it",
  "material": "grain", "backdrop": "bloom", "nav": "islands", "radius": 12, "blur": 18,
  "fonts": { "display": "newsreader", "body": "hanken-grotesk" },
  "type": { "weight": 420, "tracking": "-0.03em", "leading": 1, "stretch": "100%", "scale": 1 },
  "glassAlpha": { "light": 0.48, "dark": 0.45 },
  "light": { "bg": "", "s1": "", "s2": "", "s3": "", "s4": "", "ink": "", "soft": "", "accent": "", "fill": "", "onFill": "", "glass": "", "shade": "" },
  "dark": {}
}
```

Both themes need all twelve colours as six-digit hex.

- `s1` is the lightest part of a light scene and close to the ground in a dark one. `s2`, `s3` and `s4` are the shapes.
- In light themes keep `s2` to `s4` fairly pale. In dark themes keep them deep. Text sits straight on them.
- `glass` in a dark theme is a deep tint slightly lighter than `s1`. Do not use white.
- `shade` colours the shadows. Take it from the scene, never plain grey.

## A new backdrop

Add a block to `../glass-website/engine/css/backdrops.css` using the five `i` elements, or a drawing to `../glass-website/engine/scenes.mjs`. Then add its name to `BACKDROPS` in `engine/build.mjs`. Use only `--bg` and `--s1` to `--s4`, include at least one hard edge, and animate only `transform`.

## Matching someone else's site

Take the qualities (light, density, mood), not the artwork, logo, layout or wording. A style should be able to stand beside its reference without being mistaken for it.
