---
name: site-build
description: Use before building, redesigning or restyling any website, landing page, demo, web app UI or dashboard, in any repo. Runs a fixed design process - brief, style choice, asset plan (real photos or generated), build, and a screenshot gate against a written design floor - so nothing ships below the owner's minimum standard.
argument-hint: "[what to build, or the project path]"
---

# Site build

The owner's minimum standard lives in a `design/` folder (see `design/README.md`
in this repo). This skill makes every web build pass it. Take the steps in
order; each ends on something you can check.

## 1. Brief

Read the project's own `CLAUDE.md` and `README.md` if there are any. Then write
three lines: **subject**, **audience**, and **the job the page has to do** (the
one action a visitor should take).

For a spec demo (a free site built for a real business and sent cold), also:
- Name the real business. Its name, number, area and photos come from its own
  public pages. Anything you can't find gets marked `[VERIFY]`, never made up.
  With no business named, ask for one or stop at the brief.
- Check your client notes for a conflict, such as a business competing with an
  existing client in the same area. Raise it before you build.

**Done when:** the three lines are written, and for a demo the business is real
and has passed the conflict check.

## 2. Style

Read `design/STANDARD.md` and your `design/STYLES.md`. If a look is already
fixed, use it: by the project `CLAUDE.md`, or by a style card in `STYLES.md`
that names this project. A card in `STYLES.md` beats an older look described in
the project's README. Otherwise pick the two styles that fit the brief best and
open their reference images. Ask the owner to choose, with one line on why each
fits. If they are away, take the better fit and state that assumption in the
report.

**Done when:** one style is named and its reference image has been viewed.

## 3. Asset plan

Read `design/ASSETS.md`. List every image and clip the page needs, and give each
a source: real photo, generated, or none.

**Always ask the owner before any paid generation, however cheap.** Check the
balance, then send one request that lists, for each image or clip:
- **what** it is: the subject, the shot, the size, and where on the page it goes
- **why** it needs generating rather than a real photo or nothing
- the **model and cost**, plus the batch total and the balance left after it

Generate only what is approved. Draft cheaply, show the drafts, then render the
finals the owner picks. If generation is unavailable or out of funds, use real
photos only and say which images are still missing. Do not ship placeholders.

**Done when:** every hero and section image has a real file. No grey boxes, no
stock placeholders, no "add your photo here".

## 4. Build

Build in the chosen style: its fonts, its exact colours as CSS tokens, its
layout moves, and its signature move. Before hand-rolling an animation, search
your component index by intent. Keep the project's existing stack.

Build to `design/PERFORMANCE.md` from the first file, not as a fix at the end:
the static-site half for any site, plus the database half when the project has
one.

**Done when:** the page runs locally with real copy and real assets, and every
applicable `PERFORMANCE.md` item is in place.

## 5. Gate

Run the project's tests if it has any. Then screenshot at 1440x900 and at
375x812 (above the fold and the full page), using a browser skill or the
Playwright MCP. For an app with several routes, do this for every route its
README lists, with realistic data loaded. Put the screenshots beside the style's
reference image. Score the 8 floor rules and the clunky list in `STANDARD.md`
plus the global baselines: each one passes, or gets a named fix. Then measure
speed on mobile: `npx lighthouse <url> --only-categories=performance --quiet
--chrome-flags="--headless"` against the local or preview URL (mobile is its
default). Pass is Google's "good" line: LCP 2.5 s or less, CLS 0.1 or less, TBT
200 ms or less. Each miss gets a named fix from `PERFORMANCE.md`. Fix everything
in one batch, re-shoot once, and stop after two rounds.

**Done when:** every item passes, or the ones that still fail are named in the
report.

## 6. Report

If the look changed, update the project's README or spec where it describes the
design, so the next session doesn't read the old look as current. Then give the
owner: the screenshots, the style used, which images are generated and which are
real, any generation spend, and how to run or view the page. If it is a client
page, nothing gets sent or deployed publicly without an explicit yes.
