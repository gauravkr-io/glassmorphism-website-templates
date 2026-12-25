# Design system

For writing `custom.css`, new sections or a component in another framework.

## Tokens

| Token | Role |
| --- | --- |
| `--bg`, `--s1` to `--s4` | Scene colours. Backdrops and generated art use only these |
| `--ink`, `--soft` | Main and secondary text |
| `--accent` | Coloured text, icons and focus rings |
| `--fill`, `--on-fill` | Button colour and the text on it |
| `--glass`, `--glass-a` | Glass tint as `r g b`, and its opacity |
| `--shade`, `--shadow-a` | Shadow colour as `r g b`, and its strength |
| `--rim`, `--shine`, `--sheen` | Edge, top highlight and moving reflection |
| `--line`, `--line-strong` | Dividers and field borders |
| `--blur`, `--r`, `--r-btn`, `--r-nav` | Blur and corner sizes |
| `--nav-top`, `--nav-scrolled`, `--nav-user` | Navigation opacity. The last is the visitor's choice |
| `--font-display`, `--font-body`, `--ease`, `--gutter` | Type, easing and page margin |

## Making a glass surface

Add the class `glass`. The material, tint, blur and highlight follow the site. Inside glass, use a plain translucent fill for small parts instead of another blur:

```css
.my-chip { background: rgb(var(--glass) / .45); border: 1px solid var(--rim); }
```

`.glass` uses both `::before` and `::after`, so put decoration of your own on a child element.

## Why the contrast holds

A visitor can set glass anywhere from 0 to 100 percent. The checker therefore tests `--ink`, `--soft` and `--accent` against every scene colour with no glass, normal glass and solid glass. Passing at both ends means passing between them. In dark themes the glass is a deep tint and not white, because white glass turns pale as opacity rises and light text would vanish.

Pictures are the exception. Text over a photo, or navigation passing over one, is not covered, so check those by eye.

## Speed

Blur is the main cost. Keep blur at 24px or less, avoid blurring large moving layers, and prefer one glass panel holding ten rows to ten glass rows on a long list.

## Browser notes

- The bending in the liquid material needs Chromium. Other browsers show the same glass without the bend.
- Where blur is missing, or the visitor asks for less transparency, surfaces become nearly solid.
