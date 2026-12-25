---
name: glass-review
description: Review and fix a glass or translucent website for legibility, contrast, accessibility, performance, phone layout and design quality in both light and dark themes. Use when asked to check, audit, critique or polish a glass or glassmorphism interface, whether or not it was made with glasscraft.
---

# Glass review

Find what would make a real visitor struggle, fix it, and prove the fix. Look at rendered pages. Reading code is not a review.

## 1. Gather evidence

For a glasscraft site, run these from the person's project. Replace `<skills>` with the folder that holds this skill and `glass-website`:

```
node <skills>/glass-website/scripts/glasscraft.mjs check <site>
node <skills>/glass-website/scripts/shots.mjs <site>/dist <site>/shots --full
```

For any other site, take screenshots of each page in both themes at 1440 and 390 pixels wide, at the top and part way down. Glass changes with what is behind it, so one screenshot at the top proves little.

## 2. Check in this order

1. **Legibility.** Is every piece of text readable at a glance over the worst thing that can pass behind it? Body text needs 4.5:1 and large text 3:1, measured on the rendered pixels. Scroll the darkest and the brightest picture under the navigation.
2. **Opacity extremes.** If visitors can change opacity, test at 0 and 100 percent in both themes.
3. **Use.** Reach everything by keyboard with a visible focus ring. Menus close with Escape and return focus. Targets are at least 40 pixels. Forms say what went wrong next to the field.
4. **Phones.** No sideways scroll. Floating icons do not cover words. A dock does not hide the last line of a page.
5. **Preferences.** Test reduced motion, reduced transparency, and no script.
6. **Speed.** Count blurred layers on screen. More than about fifteen, or blur above 24 pixels on large areas, will stutter on modest phones.
7. **Truth.** Look for placeholder text, made-up reviews, figures without a source, and dead links.
8. **Design.** Does the glass have something to refract? Is there one clear focus per view? Do three sections in a row share a shape?

## 3. Report

List findings with the worst first. For each give the page, what a visitor experiences, and the fix. Separate faults from matters of taste. If something is good, say so once and move on.

## 4. Fix and prove

Make the fixes if you were asked to, then take the same screenshots again and compare. Do not call something fixed until you have seen it.

## Common faults and fixes

| Fault | Fix |
| --- | --- |
| Pale text on white glass in dark mode | Tint the glass deep instead of lightening it |
| Navigation vanishes over a picture | Raise scrolled opacity, then blur |
| Glass looks like a grey box | Put a hard edge or a second colour behind it |
| Edges look dirty | Colour the shadow from the scene, and add a bright top highlight |
| Everything floats, nothing leads | Take half the content out of cards |
| Scrolling stutters | Replace many blurred items with one blurred parent |
