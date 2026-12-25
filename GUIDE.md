<div align="center">

# Your first glass website

**A worked example, from nothing to published. No coding experience needed.**

![Seven questions in the terminal](docs/start.webp)

</div>

We will build a shop for a made-up bookshop called Bluebell Books. Follow along with the same answers, or use your own.

| | Step | You will have |
| --- | --- | --- |
| 1 | [Get ready](#1-get-ready) | Node and Glasscraft on your computer |
| 2 | [Answer seven questions](#2-answer-seven-questions) | A working site |
| 3 | [Shape the look](#3-shape-the-look) | Your layout, colour and glass |
| 4 | [Write your words](#4-write-your-words) | Your own content |
| 5 | [Add your pictures](#5-add-your-pictures) | Your photos and logo |
| 6 | [Check it](#6-check-it) | No broken links or faint text |
| 7 | [Publish it](#7-publish-it) | A site anyone can visit |

---

## 1. Get ready

**Install Node.** Download version 20 or newer from [nodejs.org](https://nodejs.org) and run the installer.

**Open a terminal.** On a Mac, press Cmd Space and type `Terminal`. On Windows, open the Start menu and type `PowerShell`.

**Check that Node works:**

```
node --version
```

You should see a number that starts with `v20` or higher.

**Download Glasscraft.** Get the [ZIP file](https://github.com/gauravkr-io/glassmorphism-website-templates/archive/refs/heads/main.zip) and unzip it somewhere you will find again, such as Documents. If you use Git, clone the repository instead.

**Go to that folder.** In the terminal, type `cd`, a space, drag the folder into the terminal, and press Enter.

**Make the commands short.** This is optional and you only do it once:

```
npm link
```

Now you can type `glasscraft`. If you skip this step, or it asks for permissions you do not have, type `node skills/glass-website/scripts/glasscraft.mjs` wherever this guide says `glasscraft`.

> **Want to look first?** Run `glasscraft gallery` and open the address it prints. Press Ctrl C in the terminal when you are done.

---

## 2. Answer seven questions

```
glasscraft start
```

| Question | Our answer |
| --- | --- |
| What is the site called | `Bluebell Books` |
| What is it for | `1` for a shop |
| Which layout | `3` for Runway |
| Your brand colour | `#7a2e8c` |
| First visit theme | `auto`, which follows the visitor's device |
| Navigation glass | `10`, which is nearly clear |
| Email address | Your own |

Press Enter on any question to accept the suggestion. Your site is now in `sites/bluebell-books`.

---

## 3. Shape the look

```
glasscraft studio sites/bluebell-books
```

Open **http://localhost:4400** in your browser.

![The studio panel beside a live site](docs/studio.webp)

Try things in this order:

1. **Layout.** Go through a few. Your words follow you.
2. **Style.** Each button is a different mood. **Yours** takes you back.
3. **Nav at top** and **Nav scrolled.** Scroll the page to see the second one. A good pair is 0% and 60%.
4. **Glass, Blur and Corners.** Small moves are enough.
5. **Light or dark.** Always look at both.

Press **Save to my site** when you like it. Go back to the terminal and press Ctrl C to stop.

Changed your mind? The version before your last save is in `site.backup.json`. Copy its contents into `site.json` to go back.

---

## 4. Write your words

Open the folder `sites/bluebell-books` and open `site.json` in a text editor. [VS Code](https://code.visualstudio.com) is free and marks mistakes in red.

In the terminal, start a preview that updates each time you save:

```
glasscraft dev sites/bluebell-books
```

**Change the headline.** Find the first `"title"` inside `"sections"`. The word between stars gets the accent colour.

```json
"title": "Books for *slow* afternoons",
"text": "New, old and slightly foxed. Chosen by three people who read them.",
```

**Change a product.** Find `"products"` near the top. Each one looks like this:

```json
{
  "id": "night-train",
  "name": "The Night Train",
  "text": "A short novel for a long journey.",
  "price": 12,
  "group": "Fiction",
  "media": { "art": "ticket", "alt": "A drawing of a ticket" }
}
```

Copy a block to add a product. Give each one its own `id`, and put a comma between blocks but not after the last.

**Change the navigation glass by hand:**

```json
"opacity": { "top": 0, "scrolled": 0.6 }
```

**Add a section.** Paste this between two others inside `"sections"`, followed by a comma:

```json
{
  "type": "faq",
  "id": "help",
  "title": "Good to know",
  "items": [
    { "q": "Do you post abroad?", "a": "Yes, to most of Europe." },
    { "q": "Can I return a book?", "a": "Within thirty days, if it still looks new." }
  ]
}
```

There are 20 kinds of section. See [the full list](skills/glass-website/references/sections.md).

> **The page did not change?** Look at the terminal. It names the page and section with the problem. Most often it is a missing comma or quote mark.

---

## 5. Add your pictures

Put your files in `sites/bluebell-books/assets`. Then swap the drawing for your photo:

```json
"media": { "src": "assets/night-train.webp", "alt": "The Night Train, paperback cover" }
```

`alt` describes the picture for people who cannot see it. Say what it shows in a few words.

Add your logo near the top of the file:

```json
"logo": { "src": "assets/logo.svg" }
```

Photos load faster when they are WebP or JPEG files under about 300 KB. [Squoosh](https://squoosh.app) shrinks them in your browser.

---

## 6. Check it

```
glasscraft check sites/bluebell-books
```

You want to see **All checks passed**. A line marked `error` tells you what to fix. A line marked `note` is advice.

Then use the site yourself:

- [ ] Look at every page in light and in dark
- [ ] Make the browser window as narrow as a phone
- [ ] Put something in the basket and press **Check out**
- [ ] Send yourself a message with the form
- [ ] Read every word once more. The demo text is made up, so none of it should be left

---

## 7. Publish it

Add your web address near the top of `site.json`, so search engines and link previews work:

```json
"url": "https://bluebell.example"
```

Then build the finished files:

```
glasscraft build sites/bluebell-books
```

Upload everything inside `sites/bluebell-books/dist` to a static host. Cloudflare Pages, Netlify and GitHub Pages all accept a folder of files like this one.

To update the site later, change `site.json`, build again, and upload again.

---

## The same steps for other sites

| You are making | Answer to question 2 | Layouts to try first | Edit these first |
| --- | --- | --- | --- |
| A **shop** | 1 | Shelf, Runway, Gadget, Monolith | `products`, `checkout`, `currency` |
| A **portfolio** | 2 | Studio, Gallery, Index | The `collection` or `gallery` section |
| A **CV** | 2 | Résumé | `person`, then the `timeline` section |
| A **business** | 3 | Slab, Vellum, Dune, Booking | `cards`, `pricing`, `contact` |
| A **café** | 3 | Café | The hero `items`, which are the menu |
| An **event** | 3 | Poster | `countdown`, `timeline`, `pricing` |

## Let an AI agent do it

If you use a coding agent such as Claude Code, Codex, Gemini CLI, Copilot or Cursor, open the folder you downloaded in it and describe the site you want:

> Build a glass website for my bookshop. Use the runway layout and the colour #2f5bea. Ask me for the products and prices.

It works on the same `site.json`, so you can still open the studio and change anything by hand. The [README](README.md#use-it-with-an-ai-coding-agent) shows how to add the skills to your other projects.

## Quick help

| Problem | Answer |
| --- | --- |
| `command not found: glasscraft` | Use the long form from step 1 |
| `Port 4400 is busy` | Add `--port 4401` to the command |
| The folder is not empty | Choose a new name. Glasscraft never writes over a site |
| Text is hard to read over my photo backdrop | Raise `veil`, as shown in [the settings](skills/glass-website/references/config.md) |
| I want my colours but a new layout | `glasscraft layout sites/bluebell-books reef --keep colours` |
| I want visitors to have fewer controls | Set `"controls": ["theme"]` |

## Small dictionary

- **Terminal**: the window where you type commands.
- **site.json**: the one file that holds your words and settings.
- **Layout**: how the page is arranged. **Style**: its colours, light and type.
- **Material**: what kind of glass. **Backdrop**: the scene behind it.
- **dist**: the finished files, ready to upload.
