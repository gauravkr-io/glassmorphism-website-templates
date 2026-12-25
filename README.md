<div align="center">

![Glasscraft, twenty-three glass layouts in light and dark](docs/banner.jpg)

# Glasscraft: Glassmorphism Website Templates

**Twenty-three free glass layouts for ecommerce, portfolio and business websites.**<br>
Light and dark mode, floating icons, and navigation you can fade from clear to solid.<br>
Plain HTML, CSS and JavaScript. Works with Claude Code, Codex, Gemini CLI, Copilot and Cursor.

**[See the live demos](https://gauravkr-io.github.io/glassmorphism-website-templates/)**

[Start in one minute](#start-in-one-minute) · [See the layouts](#the-twenty-three-layouts) · [Recipes](#recipes) · [Use it with AI](#use-it-with-an-ai-coding-agent) · [Beginner guide](GUIDE.md) · [MIT License](LICENSE)

![Layouts changing between light and dark](docs/layouts.gif)

</div>

## Why it is different

- **Layout and content are separate.** Any of the 23 layouts can wear any content. Change your mind later and keep every word.
- **The glass is yours to set.** Navigation opacity, glass opacity, blur, corners and brand colour, all live in the browser.
- **It stays readable.** Text colours are tested against every scene at clear, normal and solid glass.
- **Nothing to install.** It needs Node 20 or newer and has no other dependencies. The finished site is plain HTML, CSS and JavaScript.

## Start in one minute

```
git clone https://github.com/gauravkr-io/glassmorphism-website-templates.git
cd glassmorphism-website-templates
node skills/glass-website/scripts/glasscraft.mjs start
```

No Git? [Download the ZIP](https://github.com/gauravkr-io/glassmorphism-website-templates/archive/refs/heads/main.zip), unzip it, and run the last command inside that folder.

Answer seven questions. You get a finished site to edit.

![Seven questions in the terminal](docs/start.webp)

Then open the studio and shape it:

```
node skills/glass-website/scripts/glasscraft.mjs studio sites/bluebell-books
```

![The studio panel beside a live site](docs/studio.webp)

Pick a layout, move the sliders, press **Save to my site**. New to this? The [beginner guide](GUIDE.md) walks through a whole example.

> **Shorter commands.** Run `npm link` once inside this folder. After that you can type `glasscraft start` instead of the full path. The rest of this page uses the short form.

## The twenty-three layouts

Select a picture to see that template and open its [live demo](https://gauravkr-io.github.io/glassmorphism-website-templates/), or run `glasscraft gallery` to browse them on your computer. The groups show what each demo was written for. Every layout works for every purpose.

### Shops

<table>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/shop"><img src="skills/glass-website/presets/shop/preview.webp" alt="Ecommerce Shop glassmorphism website template, Shelf, in light and dark mode"></a><br><b>Shelf</b> <code>--layout shop</code><br>Products stand on a glass shelf, ready to add to the basket.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/monolith"><img src="skills/glass-website/presets/monolith/preview.webp" alt="Jewellery and Interiors Shop glassmorphism website template, Monolith, in light and dark mode"></a><br><b>Monolith</b> <code>--layout monolith</code><br>Tilted panes of product circle a calm centre card. Hover to straighten them.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/runway"><img src="skills/glass-website/presets/runway/preview.webp" alt="Fashion Shop glassmorphism website template, Runway, in light and dark mode"></a><br><b>Runway</b> <code>--layout runway</code><br>Tall panes open as you move across them, like a rail of clothes.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/gadget"><img src="skills/glass-website/presets/gadget/preview.webp" alt="Single Product glassmorphism website template, Gadget, in light and dark mode"></a><br><b>Gadget</b> <code>--layout gadget</code><br>One product in the light, facts pointing at it, and a bar to buy it.</td>
</tr>
</table>

### Portfolios

<table>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/portfolio"><img src="skills/glass-website/presets/portfolio/preview.webp" alt="Developer Portfolio glassmorphism website template, Studio, in light and dark mode"></a><br><b>Studio</b> <code>--layout portfolio</code><br>Words on the left, a picture ringed with floating icons on the right.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/resume"><img src="skills/glass-website/presets/resume/preview.webp" alt="Resume and CV glassmorphism website template, Résumé, in light and dark mode"></a><br><b>Résumé</b> <code>--layout resume</code><br>An identity card on the left and your story on the right. Made for a one-page CV.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/gallery"><img src="skills/glass-website/presets/gallery/preview.webp" alt="Photography Portfolio glassmorphism website template, Gallery, in light and dark mode"></a><br><b>Gallery</b> <code>--layout gallery</code><br>A wall of pictures with one glass card in the middle.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/agency"><img src="skills/glass-website/presets/agency/preview.webp" alt="Agency glassmorphism website template, Index, in light and dark mode"></a><br><b>Index</b> <code>--layout agency</code><br>Projects listed at headline size. A preview appears as you point at each one.</td>
</tr>
</table>

### Businesses, services and events

<table>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/product"><img src="skills/glass-website/presets/product/preview.webp" alt="Product Launch glassmorphism website template, Launch, in light and dark mode"></a><br><b>Launch</b> <code>--layout product</code><br>A centred statement with a constellation of linked icons.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/event"><img src="skills/glass-website/presets/event/preview.webp" alt="Event and Conference glassmorphism website template, Poster, in light and dark mode"></a><br><b>Poster</b> <code>--layout event</code><br>Very large type across blocks of colour. Made for a date.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/retreat"><img src="skills/glass-website/presets/retreat/preview.webp" alt="Hotel and Retreat glassmorphism website template, Horizon, in light and dark mode"></a><br><b>Horizon</b> <code>--layout retreat</code><br>One statement over a wide view, with three facts on a ledge.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/atelier"><img src="skills/glass-website/presets/atelier/preview.webp" alt="Design Studio glassmorphism website template, Atelier, in light and dark mode"></a><br><b>Atelier</b> <code>--layout atelier</code><br>A framed window of overlapping sheets, with a tile board on the right.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/stillness"><img src="skills/glass-website/presets/stillness/preview.webp" alt="Wellness and Course glassmorphism website template, Stillness, in light and dark mode"></a><br><b>Stillness</b> <code>--layout stillness</code><br>A wide scene on top, then a course of picture cards with numbered pages.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/reef"><img src="skills/glass-website/presets/reef/preview.webp" alt="Travel glassmorphism website template, Reef, in light and dark mode"></a><br><b>Reef</b> <code>--layout reef</code><br>A pane with a flowing edge cuts across large artwork, with a facts bar below.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/crystal"><img src="skills/glass-website/presets/crystal/preview.webp" alt="App Landing Page glassmorphism website template, Crystal, in light and dark mode"></a><br><b>Crystal</b> <code>--layout crystal</code><br>Working cast-glass controls spread out like pieces on a table.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/workspace"><img src="skills/glass-website/presets/workspace/preview.webp" alt="Team Software glassmorphism website template, Workspace, in light and dark mode"></a><br><b>Workspace</b> <code>--layout workspace</code><br>Your words on the left, a plate of working controls on the right.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/console"><img src="skills/glass-website/presets/console/preview.webp" alt="SaaS Dashboard glassmorphism website template, Console, in light and dark mode"></a><br><b>Console</b> <code>--layout console</code><br>The home page is a control room with a side menu, tiles and a progress ring.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/strata"><img src="skills/glass-website/presets/strata/preview.webp" alt="AI Startup glassmorphism website template, Strata, in light and dark mode"></a><br><b>Strata</b> <code>--layout strata</code><br>Sheets of acrylic slide over each other inside a frame, among polished beads.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/cafe"><img src="skills/glass-website/presets/cafe/preview.webp" alt="Restaurant and Cafe glassmorphism website template, Café, in light and dark mode"></a><br><b>Café</b> <code>--layout cafe</code><br>Your words beside a written menu, with prices on dotted lines.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/clinic"><img src="skills/glass-website/presets/clinic/preview.webp" alt="Clinic and Booking glassmorphism website template, Booking, in light and dark mode"></a><br><b>Booking</b> <code>--layout clinic</code><br>The form is the first thing on the page. Made for clinics, salons and trades.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/dune"><img src="skills/glass-website/presets/dune/preview.webp" alt="Minimal Beige glassmorphism website template, Dune, in light and dark mode"></a><br><b>Dune</b> <code>--layout dune</code><br>One warm neutral. Stone and glass panes tilt around a small card.</td>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/vellum"><img src="skills/glass-website/presets/vellum/preview.webp" alt="Pastel Brand glassmorphism website template, Vellum, in light and dark mode"></a><br><b>Vellum</b> <code>--layout vellum</code><br>A lilac frame holding a white sheet, a cream ribbon and pastel cards.</td>
</tr>
<tr>
<td width="50%"><a href="https://gauravkr-io.github.io/glassmorphism-website-templates/slab"><img src="skills/glass-website/presets/slab/preview.webp" alt="Client Portal glassmorphism website template, Slab, in light and dark mode"></a><br><b>Slab</b> <code>--layout slab</code><br>The whole first screen, menu included, inside one thick slab of glass.</td>
<td width="50%"></td>
</tr>
</table>

All of them adapt to phones.

![Six layouts on phones](docs/phones.webp)

## Recipes

Each one makes a complete site you can edit.

| I want | Command |
| --- | --- |
| A fashion shop | `glasscraft new sites/shop --layout runway` |
| A single product launch | `glasscraft new sites/launch --layout gadget --brand "#e4572e"` |
| A furniture or jewellery shop | `glasscraft new sites/store --layout monolith` |
| A one-page CV | `glasscraft new sites/cv --layout resume --name "Your Name"` |
| A photographer's portfolio | `glasscraft new sites/photos --layout gallery` |
| A developer or designer portfolio | `glasscraft new sites/me --layout portfolio` |
| A studio or agency site | `glasscraft new sites/studio --layout agency` |
| A café or restaurant | `glasscraft new sites/cafe --layout cafe` |
| A clinic, salon or trade with bookings | `glasscraft new sites/clinic --layout clinic` |
| A software product | `glasscraft new sites/app --layout slab` |
| A product design studio | `glasscraft new sites/design --layout vellum` |
| Something calm, in one colour | `glasscraft new sites/calm --layout dune` |
| An event | `glasscraft new sites/event --layout event` |

**Mix any layout with any purpose** by adding `--for`:

```
glasscraft new sites/ocean-shop  --layout reef    --for shop
glasscraft new sites/ocean-me    --layout reef    --for portfolio
glasscraft new sites/ocean-firm  --layout reef    --for business
```

**Change the layout of a site you already wrote.** Your words, pages and products stay, and the old version is kept in `site.backup.json`:

```
glasscraft layout sites/cafe stillness
glasscraft layout sites/cafe stillness --keep colours
```

## Set the glass

![Navigation opacity moving from clear to solid, in light and dark](docs/opacity.gif)

Everything lives in one file, `site.json`:

```json
{
  "theme": "auto",
  "design": {
    "style": "abyss",
    "brand": "#0a84ff",
    "material": "crystal",
    "backdrop": "lake",
    "glassOpacity": 0.45,
    "blur": 16,
    "radius": 24
  },
  "nav": {
    "shape": "pill",
    "opacity": { "top": 0, "scrolled": 0.6 }
  },
  "controls": ["theme", "navOpacity", "glassOpacity", "motion"]
}
```

| Setting | Choices |
| --- | --- |
| Styles | sky, aurora, prism, ember, lagoon, noir, bloom, reed, pearl, dusk, abyss, crystal, slate, mauve, cream, stone, sand, vellum, graphite |
| Materials | frosted, clear, liquid, iridescent, grain, smoked, reeded, stained, crystal, acrylic |
| Backdrops | sky, aurora, prism, ember, lagoon, noir, bloom, columns, ribbon, lake, reef, softbox, daylight, objects, plinth, plume, beam, or your own photo |
| Navigation | pill, bar, islands, dock, rail, window, inset |
| Visitor controls | Any of theme, navigation opacity, glass opacity and motion |

Below about 45% scrolled opacity, a dark photo passing under the navigation can make its labels hard to read. The checker warns you.

## What is in the box

- 20 section types, including filters, gallery, pricing, schedule, countdown, questions and forms
- A basket that hands over to email or your own checkout
- Search with Ctrl K or Cmd K, and a phone menu
- 185 icons and 43 illustrations that recolour with the theme
- Six floating icon layouts, with your own logos if you like
- Support for keyboards, screen readers, reduced motion and reduced transparency

## Use it with an AI coding agent

Glasscraft is also a set of skills in the open `SKILL.md` format, so it works with most coding agents. The simplest way is the same for all of them: **open this folder in your agent and ask in plain words.**

> Build a glass website for my pottery studio with a shop. Use the monolith layout, our green #2f6b4f, and a navigation bar that is clear until you scroll.

| Skill | What it does |
| --- | --- |
| `glass-website` | Plans, writes and builds a whole site |
| `glass-style` | Makes a new glass look or a palette from a brand colour |
| `glass-review` | Tests and polishes a glass interface, including ones built elsewhere |

### Claude Code

Try it for one session:

```
claude --plugin-dir /path/to/glassmorphism-website-templates
```

To install it for good, run these inside Claude Code:

```
/plugin marketplace add gauravkr-io/glassmorphism-website-templates
/plugin install glasscraft@glasscraft
```

### Codex

Inside this folder, Codex finds the skills by itself. To have them in every project:

```
codex plugin marketplace add gauravkr-io/glassmorphism-website-templates
codex plugin add glasscraft@glasscraft
```

### Gemini CLI

Inside this folder, Gemini finds the skills once you trust the folder. To have them in every project:

```
gemini skills install https://github.com/gauravkr-io/glassmorphism-website-templates.git --path skills
```

### GitHub Copilot, Cursor, OpenCode and others

Inside this folder, they read the skills from `.agents/skills`. To add the skills to another project, run this in that project:

```
npx skills add gauravkr-io/glassmorphism-website-templates
```

It asks which agents you use. An agent without skills support can follow [AGENTS.md](AGENTS.md), which points to the same instructions.

> **On Windows,** `.agents/skills` uses links that Git may save as plain text files. If your agent does not find the skills, use one of the install commands above, or ask it to read `AGENTS.md`.

## Commands

| Command | Result |
| --- | --- |
| `start` | Seven questions, then a site |
| `gallery` | Every layout in your browser |
| `new <folder>` | A site from `--layout`, with `--for`, `--brand`, `--name` and `--style` |
| `layout <folder> <name>` | A new layout, the same words |
| `studio <folder>` | Live design panel with Save |
| `dev <folder>` | Rebuilds each time you save a file |
| `check <folder>` | Tests contrast, links, images and headings |
| `build <folder>` | Finished files in `dist` |
| `list` | Every layout, style, section, icon and illustration |
| `palette "#hex"` | Light and dark colours from one colour |

## Learn more

- [Beginner guide](GUIDE.md): a full example from start to published
- [Every setting](skills/glass-website/references/config.md)
- [Every section and layout](skills/glass-website/references/sections.md)
- [Creative direction](skills/glass-website/references/creative-direction.md)
- [Design system for custom CSS](skills/glass-website/references/design-system.md)

## Tests and publishing

`npm test` builds every layout with every kind of content and checks each one.

Each push to `main` runs the tests and publishes the demo site with GitHub Pages. In a fork, choose **GitHub Actions** as the source under Settings, Pages.

## License

Glasscraft is open source under the [MIT License](LICENSE). You can use, change and share it for free, including in paid and client work. Keep the copyright and license text with any copy of Glasscraft you pass on.

The fonts use the SIL Open Font License and the icons come from Lucide under the ISC License. Their texts are in [the licenses folder](skills/glass-website/assets/licenses). All names and content in the demos are made up.
