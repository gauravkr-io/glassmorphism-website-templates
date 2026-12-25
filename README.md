# Glasscraft

Skills and tools for designing complete glass websites. Give an AI coding agent a short brief, or edit one JSON file yourself, and get a fast static site with light and dark themes, floating icons and glass navigation you can set to any opacity.

![Eight glass styles, each in light and dark](docs/styles.jpg)

## What is inside

| Part | What it does |
| --- | --- |
| `skills/glass-website` | Plans, writes and builds a whole site |
| `skills/glass-style` | Makes a new glass look or a palette from a brand colour |
| `skills/glass-review` | Tests and polishes a glass interface, including ones built elsewhere |

The builder lives in `skills/glass-website`. It has no dependencies and needs Node 20 or newer.

## Try it

```
node skills/glass-website/scripts/glasscraft.mjs new sites/hello --preset portfolio --style aurora
node skills/glass-website/scripts/glasscraft.mjs studio sites/hello
```

Open http://localhost:4400. The studio panel changes the style, material, backdrop, navigation, opacity, blur and brand colour while you watch. "Copy design" gives you the JSON to keep.

Run `npm link` once and the command shortens to `glasscraft`.

| Command | Result |
| --- | --- |
| `new <folder>` | A working site from a preset |
| `dev <folder>` | Local server that rebuilds when you save |
| `studio <folder>` | The same, with the design panel |
| `build <folder>` | Static files in `dist`, ready for any host |
| `check <folder>` | Tests contrast, links, images and headings |
| `palette "#hex"` | Light and dark colours from one brand colour |
| `list` | Every style, section, icon and piece of art |

## Use it with Claude Code

```
claude --plugin-dir /path/to/glasscraft
```

Then ask for what you want, for example "Build a glass website for my pottery studio, with a shop and a very clear navigation bar".

To install it for good, from inside Claude Code:

```
/plugin marketplace add /path/to/glasscraft
/plugin install glasscraft@glasscraft
```

## What you can choose

- **8 styles**: sky, aurora, prism, ember, lagoon, noir, bloom, reed
- **8 materials**: frosted, clear, liquid, iridescent, grain, smoked, reeded, stained
- **8 backdrops**, or your own photo
- **5 navigation shapes**: pill, bar, islands, dock, rail
- **6 floating icon layouts**, using 111 built-in icons or your own logos
- **20 section types**, including a shop with a basket, pricing, filters, gallery, schedule and forms
- **5 starter sites**: portfolio, product, shop, event, retreat

They mix freely, and any brand colour can replace the palette.

## Navigation opacity

```json
"nav": { "shape": "pill", "opacity": { "top": 0, "scrolled": 0.6 } }
```

That bar is invisible at the top of the page and becomes a pane of glass after scrolling. Visitors can also adjust it from the appearance panel. Text colours are tested against each scene at 0, normal and full glass opacity, so they stay readable across the range. Photos are the exception and need a look by eye.

![The appearance panel](docs/appearance-panel.jpg)

## Tests

```
npm test
```

## Licences

The code is MIT. Fonts use the SIL Open Font License and icons come from Lucide under the ISC licence. Their texts are in `skills/glass-website/assets/licenses`. All names and content in the presets are made up.
