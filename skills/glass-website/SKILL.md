---
name: glass-website
description: Build a complete, multi-page glass website from a short brief, with light and dark themes, floating icons and glass navigation whose opacity can be adjusted. Use when someone asks for a glass, glassmorphism, frosted, translucent or liquid-look website, landing page, portfolio, shop, event or product site, or wants to change one made with glasscraft.
---

# Glass website

You design the site and write its content in one `site.json`. The builder turns that into static HTML, CSS and JavaScript with no dependencies. Your effort belongs in the idea, the words and the composition, because the glass, the themes, the navigation and the accessibility work are already handled.

Paths below are relative to this skill's folder. Run commands with `node scripts/glasscraft.mjs`, written here as `glasscraft`. Node 20 or newer is needed.

## Workflow

### 1. Understand the brief

Find out three things: who the site is for, what a visitor should do there, and what makes this subject different from its neighbours. If the person gave a brief, take the answers from it. Ask only what you cannot work out, in one short message. If they want you to choose, choose and say what you chose.

Collect real material: name, logo, photos, prices, dates, links. Never invent customers, reviews, figures, awards or work history. Leave out a section you have no true content for.

### 2. Choose a direction

Read `references/creative-direction.md`. Pick a style because its light suits the subject, then change at least two other things (backdrop, navigation shape, brand colour, floating layout, hero, type) so the site does not look like the starter.

| Style | Material | Scene | Suits |
| --- | --- | --- | --- |
| `sky` | Frosted | Clouds and hills, moon at night | Portfolios, consultants, education |
| `aurora` | Clear | Curtains of light over ridges | Software, developer tools, AI |
| `prism` | Iridescent rim | Hard beams of split colour | Studios, fashion, launches |
| `ember` | Grainy | Low sun and dunes | Hospitality, food, slow brands |
| `lagoon` | Liquid, bends light | Bubbles and swell | Apps, wellness, consumer |
| `noir` | Smoked | Drafting grid and one signal colour | Architecture, film, engineering |
| `bloom` | Stained, each pane tinted | Large petals | Shops, beauty, craft |
| `reed` | Fluted | Tall colour blocks | Events, music, exhibitions |

If none fits, make a new one with the `glass-style` skill.

### 3. Start the site

```
glasscraft new my-site --preset portfolio --style aurora --brand "#0a84ff"
```

Presets are complete working examples: `portfolio`, `product`, `shop`, `event`, `retreat`. Pick the one with the closest **structure**, not the closest look. All of its content is made up, so replace every word.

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
glasscraft studio my-site
```

This opens the site with a panel for style, material, backdrop, navigation shape, both navigation opacities, glass, blur, corners and brand colour. "Copy design" gives JSON for `site.json`. Offer this to the person, because it is the quickest way for them to steer the look.

### 6. Check before you hand over

```
glasscraft check my-site
node scripts/shots.mjs my-site/dist my-site/shots --full
```

`check` must finish with no errors. `shots` needs Playwright. Look at the pictures in both themes at both sizes and fix what looks wrong. Then use the `glass-review` skill for anything important.

### 7. Hand over

The site is in `my-site/dist` and works on any static host, or by opening `index.html`. Tell the person which content is still a placeholder.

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
- Use a framework only if the person asks for one. The CSS files work unchanged in any framework.

## Limits to respect

- Glass needs something behind it. Never put glass over a flat colour.
- Do not stack glass on glass more than two deep.
- Brand logos must come from the owner as files. Do not redraw them.
- There is no server. Forms open an email or post to a URL you set, and the basket hands over to an email or an outside checkout.
