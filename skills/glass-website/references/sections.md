# Sections

Each section is an object with a `type`. Most accept `id`, `title`, `text` and `align` (`center` or `split`). Give a section an `id` if anything links to it.

| Type | Use it for | Main fields |
| --- | --- | --- |
| `hero` | The top of a home page | `variant`, `note`, `title`, `text`, `actions`, `media`, `floats`, and more below |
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

Each layout uses one of these. All of them read the same fields, so changing `variant` is safe.

| Variant | Shows | Fields it makes the most of |
| --- | --- | --- |
| `split` | Words and a picture | `media`, `floats` |
| `center` | A centred statement | `media`, `floats` |
| `poster` | Very large words | A short `title` |
| `horizon` | A statement and three facts | `items` |
| `shelf` | Four objects standing on glass | `items` with `media` and `price` |
| `lookbook` | Up to five panes that open | `items` with `media` |
| `shards` | Four tilted panes | `items` with `media` |
| `stage` | One object with callouts | `media`, four `points`, one `items` product |
| `window` | Side panel, main sheet, six tiles | `aside`, `items`, `tags` |
| `layers` | Three overlapping sheets | Two `items` with `text` and `media` |
| `panorama` | Wide picture above paged cards | `media`, `tags`, `stats`, `progress`, `items` |
| `wave` | A flowing pane over artwork | `media`, three `items`, `stats` |
| `kit` | Working controls on the page | `controls`, three `items` |
| `panel` | Working controls on a plate | `controls`, three `items` |
| `dashboard` | Side menu, tiles, ring, list | `items`, `progress`, `stats` |
| `board` | A list with dotted lines | `items` with `price` |
| `profile` | An identity card | `person`, `media`, `items`, `stats` |
| `mosaic` | A picture wall | Eight `items` with `media` |
| `index` | A list at headline size | `items` with `tags` and `media` |
| `booking` | A form | `form`, `items` as reasons |
| `tilt` | Four stone or glass panes, one quiet colour | `items` with `slab` or `veil` art |
| `canvas` | Side panel, white sheet, six pastel cards | `aside` (with `subtitle` and `to`), `items` with short `text`, `tags`, `links` |
| `cockpit` | Tabs, six tiles, numbered steps, list | `items` with `icon` and `groups`, `steps`, `progress` |

**Fields**

- `items`: `{ "icon", "title", "text", "media", "price", "tags", "to" }`. Use `{ "product": "id" }` to show something from the shop.
- `progress`: `{ "label": "Step 3 of 5", "value": 3, "max": 5 }`
- `person`: `{ "name", "role", "ways": [{ "icon", "label", "to" }] }`
- `aside`: `{ "title", "text", "card", "icon" }`
- `steps`: a list of up to five short names, shown one at a time beside the ring
- `links`: `[{ "label", "to" }]`, a small menu at the foot of the sheet
- `controls`: `{ "title", "search", "select", "toggle", "toastLabel", "toast", "card": { "title", "text", "action" } }`
- `form`: the same as in the `contact` section, with an optional `title`

Anything you leave out is borrowed from the page: products first, then the next section with items. For the best result write `items` yourself.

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
- They work with `split`, `center`, `poster` (as an `arc`) and `horizon` (as an `arc`). Other heroes leave them out.
- They settle into a row on small screens and hold still when motion is off.

## Form fields

`{ "label": "Date", "name": "date", "type": "date", "optional": true }`. Types are any HTML input type, plus `textarea` and `select` with `options`. Personal data goes wherever `action` points, so name that service in the privacy page.
