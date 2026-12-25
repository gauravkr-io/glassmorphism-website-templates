---
name: glass-website
description: Build a complete, multi-page glass website from a short brief, with light and dark themes, floating icons and glass navigation whose opacity can be adjusted. Use when someone asks for a glass, glassmorphism, frosted, translucent or liquid-look website, landing page, portfolio, shop, event or product site, or wants to change one made with glasscraft.
---

# Glass website

You design the site and write its content in one `site.json`. The builder turns that into static HTML, CSS and JavaScript with no dependencies. Your effort belongs in the idea, the words and the composition, because the glass, the themes, the navigation and the accessibility work are already handled.

Files such as `references/config.md` and `scripts/glasscraft.mjs` are in this skill's folder. Sites belong in the person's own project, never in the skill's folder. So stay in their project and call the builder by its full path, `node <this skill's folder>/scripts/glasscraft.mjs`, written here as `glasscraft`. Node 20 or newer is needed.

## Workflow

### 1. Understand the brief

Find out three things: who the site is for, what a visitor should do there, and what makes this subject different from its neighbours. If the person gave a brief, take the answers from it. Ask only what you cannot work out, in one short message. If they want you to choose, choose and say what you chose.

Collect real material: name, logo, photos, prices, dates, links. Never invent customers, reviews, figures, awards or work history. Leave out a section you have no true content for.

### 2. Choose a layout

A layout is a first screen, a scene, a kind of glass and a navigation shape that belong together. Content is separate, so every layout takes any content. Pick by how the visitor should meet the subject.

| Layout | First screen | Drawn for |
| --- | --- | --- |
| `portfolio` | Words beside a picture ringed with icons | Portfolio |
| `resume` | Identity card beside your story | CV |
| `gallery` | Wall of pictures, one glass card | Photographers, artists |
| `agency` | Projects listed at headline size | Studios |
| `shop` | Products standing on a glass shelf | Small ranges |
| `runway` | Tall panes that open on hover | Fashion |
| `monolith` | Tilted panes around a centre card | Interiors, jewellery |
| `gadget` | One product, callouts, buy bar | Single product |
| `atelier` | Framed window of overlapping sheets | Design, hardware |
| `strata` | Acrylic sheets sliding over each other | AI, cloud, consulting |
| `console` | Dashboard with tiles and a ring | Business software |
| `workspace` | Words beside a plate of controls | Team tools |
| `crystal` | Cast-glass controls on a table | Apps, design systems |
| `product` | Centred statement, linked icons | Launches |
| `stillness` | Wide scene above paged cards | Wellness, courses |
| `reef` | Flowing pane across large artwork | Travel, nature, games |
| `retreat` | One statement over a horizon | Places to stay |
| `event` | Very large type over colour | Events |
| `cafe` | Words beside a written menu | Food, price lists |
| `clinic` | The form comes first | Bookings |
| `vellum` | Lilac frame, white sheet, cream ribbon, pastel cards | Product design, consumer brands |
| `slab` | Menu and page inside one thick slab of glass | Dashboards, portals |
| `dune` | Stone and glass panes in one warm neutral | Premium services, when colour should stay quiet |

Then read `references/creative-direction.md` and change at least two things (brand colour, backdrop, material, type, navigation shape) so the result does not look like the demo. If no style fits the brand, make one with the `glass-style` skill.

### 3. Start the site

```
glasscraft new sites/my-site --layout reef --for shop --brand "#0a84ff" --name "My Shop"
```

`--for` picks content for a shop, portfolio or business. Leave it out to get the layout's own demo. All demo content is made up, so replace every word. To change layout later and keep the words, run `glasscraft layout sites/my-site strata`.

For a person working alone, suggest `glasscraft start`, which asks seven questions, and the [beginner guide](https://github.com/gauravkr-io/glassmorphism-website-templates/blob/main/GUIDE.md). `glasscraft gallery` shows every layout in the browser.

### 4. Write `site.json`

Read `references/config.md` for every field and `references/sections.md` for the section types. Plan each page as an argument: what the visitor needs to believe first, second and third. Vary the section types down the page. Three card grids in a row is a sign the page has not been designed.

Copy rules:
- Say what the thing is and does, in the visitor's words.
- Headlines run three to nine words. Mark one word or phrase with `*asterisks*` for the accent.
- Buttons name the action: "Book a table", not "Get started".
- Cut any sentence that would be true of a competitor.
- Follow the owner's own style rules when they have them.

### 5. Tune it by eye

```
glasscraft studio sites/my-site
```

This opens the site with a panel for layout, style, material, backdrop, navigation shape, both navigation opacities, glass, blur, corners and brand colour. "Save to my site" writes the choice to `site.json` and keeps a backup. Offer this to the person, because it is the quickest way for them to steer the look.

### 6. Check before you hand over

```
glasscraft check sites/my-site
node <this skill's folder>/scripts/shots.mjs sites/my-site/dist sites/my-site/shots --full
```

`check` must finish with no errors. `shots` needs Playwright. Look at the pictures in both themes at both sizes and fix what looks wrong. Then use the `glass-review` skill for anything important.

### 7. Hand over

The site is in `sites/my-site/dist` and works on any static host, or by opening `index.html`. Tell the person which content is still a placeholder.

## What every site gets

- Light, dark and automatic themes, applied before first paint and remembered.
- Navigation with separate opacity at the top and after scrolling, plus a slider for visitors.
- An appearance panel with theme, navigation opacity, glass opacity and motion. Choose which appear with `controls`.
- Search with Ctrl K or Cmd K, a phone menu, page transitions and scroll reveals.
- Text that passes WCAG AA against the scene at any glass opacity.
- Support for reduced motion, reduced transparency, no JavaScript and browsers without blur.

## Going further

- `custom.css` in the site folder is added last. Use the tokens in `references/design-system.md` so both themes keep working.
- `styles/<name>.json` in the site folder adds a style for that site only.
- For something no section can do, add a renderer to `engine/sections.mjs`, its CSS to `engine/css/sections.css` and an example to a preset, then run the tests.
- For a new layout, add a composition to `engine/heroes.mjs`, its CSS to `engine/css/heroes.css`, and a folder in `presets` with `site.json` and `layout.json`. It then appears in every command. Build it with shop, portfolio and business content before keeping it.
- Use a framework only if the person asks for one. The CSS files work unchanged in any framework.

## Limits to respect

- Glass needs something behind it. Never put glass over a flat colour.
- Do not stack glass on glass more than two deep.
- Brand logos must come from the owner as files. Do not redraw them.
- There is no server. Forms open an email or post to a URL you set, and the basket hands over to an email or an outside checkout.
