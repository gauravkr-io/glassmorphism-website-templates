# Glasscraft

Skills and a zero-dependency builder for glass websites. It needs Node 20 or newer. There is nothing to install.

## Building or changing a website

Read the matching file before you start, and follow it:

| Task | Read |
| --- | --- |
| Build a glass website, or change one made here | `skills/glass-website/SKILL.md` |
| Make a new glass look, or match a brand | `skills/glass-style/SKILL.md` |
| Test, review or polish a glass interface | `skills/glass-review/SKILL.md` |

From the repository root, run the builder like this. Where the skills say `glasscraft`, this is the command they mean.

```
node skills/glass-website/scripts/glasscraft.mjs <command>
```

- Put new sites in `sites/<name>`. Git ignores that folder.
- Edit `site.json` and `custom.css` in the site. Never edit `dist`, because each build replaces it.
- Every site must pass `check` with no errors before you call it finished.
- `start`, `studio`, `dev` and `gallery` wait for a person and keep running. To create a site yourself, use `new`.

## Changing Glasscraft itself

- The skills live in `skills`. `.agents/skills` only links to them, so edit the originals.
- Keep it free of dependencies.
- `npm test` must pass. It builds every layout with every kind of content.
- Write documents in plain words, without em dashes or semicolons in prose.
