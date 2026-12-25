# site.json

## Top level

| Field | Meaning | Default |
| --- | --- | --- |
| `name`, `description` | Required. The description is used for search results | |
| `url` | Public address. Turns on the sitemap, canonical links and share image | |
| `image` | Share image, 1200 x 630, such as `assets/share.jpg` | |
| `lang`, `currency` | Such as `en-GB` and `INR` | `en`, `USD` |
| `logo` | `{ "src": "assets/logo.svg" }` or `{ "icon": "gem" }` | Name only |
| `favicon` | Path to a file | The first letter in the brand colour |
| `theme` | First visit: `auto`, `light` or `dark` | `auto` |
| `controls` | Which controls visitors get: `theme`, `navOpacity`, `glassOpacity`, `motion` | All four |
| `design`, `nav`, `pages`, `footer` | See below | |
| `products`, `checkout` | See Shop | |
| `text` | Replace any built-in label, for tone or translation | English |

Files go in the site's `assets` folder and are referred to as `assets/name.webp`.

## design

```json
{
  "style": "aurora",
  "brand": "#0a84ff",
  "spread": 45,
  "material": "liquid",
  "backdrop": "prism",
  "glassOpacity": { "light": 0.5, "dark": 0.4 },
  "blur": 14,
  "radius": 24,
  "fonts": { "display": "newsreader", "body": "hanken-grotesk" },
  "type": { "weight": 600, "tracking": "-0.03em", "leading": 1, "scale": 0.95 },
  "light": { "accent": "#005c4b" },
  "dark": {}
}
```

Only `style` is needed. Everything else overrides it.

- `brand` builds a new light and dark palette from one colour, with contrast already corrected.
- `spread` sets how far the scene colours move from the brand hue. 20 is calm and 70 is loud.
- `material`: frosted, clear, liquid, iridescent, grain, smoked, reeded, stained, crystal, acrylic.
- `style`: sky, aurora, prism, ember, lagoon, noir, bloom, reed, pearl, dusk, abyss, crystal, slate, mauve, cream, stone, sand, vellum, graphite.
- `backdrop`: sky, aurora, prism, ember, lagoon, noir, bloom, columns, ribbon, lake, reef, softbox, daylight, objects, plinth, plume, beam. For a photo use `{ "image": "assets/view.webp", "veil": 0.6 }`. The checker cannot see inside a photo, so look at it in both themes and raise `veil` until text is easy to read.
- Fonts: inter, schibsted-grotesk, archivo, newsreader, hanken-grotesk, bricolage-grotesque, familjen-grotesk, young-serif, unbounded. They are served from the site itself.

## nav

```json
{
  "shape": "pill",
  "opacity": { "top": 0.15, "scrolled": 0.6 },
  "search": true,
  "items": [{ "label": "Work", "to": "/work", "icon": "briefcase" }],
  "action": { "label": "Hire me", "to": "/#contact" }
}
```

- `opacity` runs from 0, fully clear, to 1, solid. One number sets both. Blur rises as opacity falls. Keep `scrolled` at 0.45 or more, because pictures pass underneath.
- `shape`: `pill` floats, `bar` spans the page, `islands` splits into three, `dock` sits at the bottom with icons, `rail` stands at the side, `window` forms the top edge of the `window` and `layers` heroes and lets go on scroll, `inset` places the menu inside the `cockpit` hero and becomes a pill after it.
- Every item needs an `icon`, used by the dock, the rail and the phone menu.

## Links

`/` is the home page, `/work` a page, `/work#basket` a section with that `id`. Web, `mailto:` and `tel:` links work as they are.

## pages

```json
{ "path": "index", "title": "...", "description": "...", "sections": [] }
```

A page can also have `image`, a share picture used in place of the site's own, and `schema`, a schema.org object that search engines read.

The first page must be `index`. Paths use lowercase letters, digits and hyphens.

## Copy marks

`*accent*`, `**bold**`, `` `code` `` and `[text](link)` work in titles and text.

## Media

- Photo: `{ "src": "assets/desk.webp", "alt": "A desk by a window", "width": 1200, "height": 900 }`
- Generated art: `{ "art": "layers", "alt": "Stacked glass", "seed": "any text" }`. It recolours itself with the theme. A new `seed` gives a new arrangement. `glasscraft list` shows the motifs.

Use real photos when the owner has them. Generated art is for ideas, not a stand-in for a product or a person.

## Shop

```json
"currency": "INR",
"checkout": "https://shop.example.com/checkout",
"products": [{ "id": "low-bowl", "name": "Low bowl", "text": "...", "price": 1800, "group": "Table", "media": {} }]
```

Listing products adds the basket. `checkout` can be a `mailto:` address, which writes the order as an email, or a web address, which receives `?items=low-bowl:2,vase:1`. The receiving server must look prices up itself and never trust the browser.

## footer

```json
{ "text": "...", "groups": [{ "title": "Pages", "links": [{ "label": "Work", "to": "/work" }] }], "owner": "...", "note": "..." }
```
