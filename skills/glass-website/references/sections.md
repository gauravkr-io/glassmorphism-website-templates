# Sections

Each section is an object with a `type`. Most accept `id`, `title`, `text` and `align` (`center` or `split`). Give a section an `id` if anything links to it.

| Type | Use it for | Main fields |
| --- | --- | --- |
| `hero` | The top of a home page | `variant`, `note`, `title`, `text`, `actions`, `media`, `floats` |
| `pagehead` | The top of every other page | `title`, `text`, `actions` |
| `bento` | Uneven tiles with a clear lead | `items` with `width` 2, 3, 4 or 6, adding up to 6 per row |
| `cards` | Equal choices | `columns`, `items` |
| `showcase` | Alternating picture and text | `items` with `title`, `text`, `points`, `action`, `media` |
| `collection` | Work or posts with filters | `items` with `groups`, `tags`, `media`, `to` |
| `steps` | A real sequence | `items` with `title`, `text` |
| `timeline` | Dates, schedules, releases | `items` with `when`, `title`, `meta`, `text`, `tags` |
| `stats` | True figures only | `items` with `value`, `label` |
| `strip` | Tools, or logos you have permission to show | `items` with `icon` or `src`, and `label` |
| `gallery` | Pictures that open larger | `items` with `media`, `caption` |
| `products` | Shop grid with basket | `items` as a list of product ids, or leave out for all |
| `pricing` | Plans | `items` with `name`, `text`, `monthly`, `yearly`, `unit`, `points`, `action`, `pick` |
| `quotes` | Real reviews from real people, with permission | `items` with `quote`, `name`, `role` |
| `people` | Team or speakers | `items` with `name`, `role`, `text`, `media` or `icon` |
| `faq` | Questions people do ask | `items` with `q`, `a` |
| `countdown` | A fixed date | `until` as an ISO date with its offset |
| `contact` | Form and contact details | `form` with `mailto` or `action`, `fields`, `submit`, and `ways` |
| `cta` | One closing invitation | `title`, `text`, `actions`, `art` |
| `prose` | Articles and policies | `src` for a Markdown file, or `markdown` |

Tiles in `bento`, `cards` and `collection` share these fields: `icon`, `title`, `text`, `tags`, `media`, `to`, `more`.

## Hero variants

- `split`: words on one side, picture on the other. The safe choice when there is a strong picture.
- `center`: a statement with icons around it, and an optional wide picture below.
- `poster`: very large words at the bottom of the screen with a glass footer. Best with a short title and a strong backdrop.

## Floating icons

```json
"floats": {
  "layout": "constellation",
  "items": [
    { "icon": "database", "label": "Backups" },
    { "icon": { "src": "assets/logos/tool.svg" }, "label": "Tool", "depth": 1.2 },
    { "icon": "sun", "name": "Light", "x": 80, "y": 20 }
  ]
}
```

| Layout | Shape | Best with |
| --- | --- | --- |
| `orbit` | A ring around the picture | `split` |
| `edges` | Down both sides of the picture | `split`, with labels |
| `scatter` | Loose, either side of the words | `center` |
| `constellation` | Scatter joined by dotted lines | `center` |
| `arc` | A rising curve across the page | `poster` |
| `column` | Down the right side | `split` |

- Four to seven items works. Each should tell the visitor something.
- `depth` from 0.4 to 1.4 sets size and how far the icon follows the pointer.
- `x` and `y` place one by hand, in percent.
- Without a `label`, give a `name` for screen readers.
- They settle into a row on small screens and hold still when motion is off.

## Form fields

`{ "label": "Date", "name": "date", "type": "date", "optional": true }`. Types are any HTML input type, plus `textarea` and `select` with `options`. Personal data goes wherever `action` points, so name that service in the privacy page.
