---
name: taste-deep
description: Deep reverse-engineering of a website's design across many pages, not just the landing page. Crawls 6 to 8 pages by template type, scrolls through each with real wheel events, records scroll-driven animation and pinned sections, hovers and clicks menus, tabs, accordions, search and filters, records focus and form states, and checks mobile and tablet. Use when the owner wants the full design picture of a site, e.g. "/taste-deep <url>", "go through the whole site", "how does X animate on scroll", "what do its menus and hover states do". The cheaper single-page `taste` skill stays for quick looks.
---

# taste-deep: whole-site design capture

`taste` measures one landing page from one screenshot. This skill walks the site like a visitor: many pages, full scroll, hover, click, keyboard, phone width. A script does the capture and writes measurements and screenshots to disk. You then read the compact summary and a few contact sheets and write the profile.

## What the script records per page
- Tokens: colour by area, fonts, sizes, weights, tracking, line heights, radii, shadows, transitions, spacing, buttons, grid, container widths, image ratios.
- **Section recipe**: top-to-bottom list of blocks with height, background, heading size and alignment, layout (grid or flex columns), counts of images, video, links and buttons.
- **Scroll pass**: real wheel events in steps with a screenshot at each. Elements that change transform, opacity, filter, clip-path or height while scrolling, elements pinned by JS or sticky, the sticky header's style at every step, and the browser's animation list (type, properties, duration, easing, and whether it is scroll-driven).
- **Libraries**: GSAP, ScrollTrigger, Lenis, Locomotive, Framer, Swiper, Webflow, Next, canvas, video counts.
- **Hover**: nav link, primary and outline button, image card, text link, footer link, icon button. Computed-style diff, the image's own change, the transition, before and after crops.
- **Click**: menu triggers, tabs, accordions, search, filter and sort, carousel next. What new block appears (size, background, radius, shadow, text), animations started, screenshot.
- **Keyboard and forms**: focus ring styles over 7 Tab presses; an email field at rest, focused and invalid.
- **Responsive**: 375px (overflow, h1 size, nav pattern, hamburger menu panel, four scroll shots) and 768px.

## Run it
Raw captures go to a scratch folder outside any synced folder (they are large).

```bash
S="$HOME/.claude/skills/taste-deep/scripts"
OUT=<scratch dir>        # e.g. $CLAUDE_JOB_DIR/tmp/td
node "$S/deep.mjs" <url> "$OUT" --pages 8 --budget 400     # about 4 to 6 minutes per site
python "$S/sheet.py" "$OUT/<domain>"                        # contact sheets
node "$S/summarize.mjs" "$OUT/<domain>"                     # compact measurements, also saved as summary.md
```

Several sites can run in parallel (3 at a time is comfortable): each run launches its own browser. Use `run_in_background` and wait for the notice; do not poll.

Needs `playwright-core` in `scripts/` (install it: see below) and a Chromium under `~/AppData/Local/ms-playwright`. If either is missing: `cd scripts && npm i playwright-core` and `npx playwright install chromium`.

## Then read, in this order
1. `summary.md` (about 4k tokens). Pages measured, system tokens (SYS = on 2+ pages), section recipes, motion, hover, clicks, focus, responsive.
2. Contact sheets, newest evidence first: `pages/<slug>/sheet-scroll-1.jpg` for the home and for each inner page type, `sheet-interact-1.jpg` for menus and panels, `sheet-hover.jpg`, `sheet-mobile.jpg`. View five or six images per site, not every frame.
3. `data.json` of a page only to look up one number. Do not read raw files wholesale.

## Write the profile
Requires the public `taste` skill (github.com/senlindesign/taste-skill), whose reference files this one reuses. Same files and format as `taste` so your `design/` folder stays consistent: `{domain}.md` (Design Map, then Taste DNA) and `{domain}.json`, using the schema and rules in `~/.claude/skills/taste/references/step4-observer.md` and the banned-phrase list in `step3-taste.md`. Then add these sections to the Design Map, which `taste` cannot produce:

- **Pages analysed**: each URL with its template type.
- **Page recipes**: per template, the section order with heights, backgrounds and layout.
- **Motion catalogue**: what animates, on what trigger (scroll, hover, click, load), property, duration, easing. Say plainly when something is scroll-driven or pinned, and when no motion was found.
- **Interaction catalogue**: hover, click, focus and form states with real values.
- **Responsive behaviour**: what changes at 375 and 768.

Taste DNA rules from `taste` still apply: 3 to 4 principles, each Trigger / Decision / Reason / Evidence, at least one restraint trade-off, no principle without a measured number, delete the generic ones. With inner pages, prefer principles that only show up there (a detail-page layout, a menu panel, a filter state). Mark values seen on 2+ pages as SYS.

Run the anti-slop grep and `python -m json.tool` on both files before finishing.

## Honesty rules
- State what was and was not captured: blocked pages, pop-ups that could not be closed (the script removes overlays covering the page, and counts them in `removedOverlays`), pages cut by the budget.
- Hover and click tests sample 6 to 9 elements per page. Say "sampled", never "all".
- Scroll-driven animation is detected by sampling computed styles at each wheel step. JavaScript that animates canvas or WebGL internals is not visible; report only that a canvas exists.
- Nothing in this skill evades bot detection. A site that blocks the automated browser is recorded as blocked and reported; do not retry with spoofed headers or fingerprints. Offer a different public page on the same domain instead.
- Logged-in app screens are out of scope.
- Do not submit forms or add anything to a cart. The script only types an invalid email into a field and tabs away.

## Cost
Free: Playwright and Chromium are local. The cost is tokens for reading the summary and sheets, roughly 25k to 40k per site.
