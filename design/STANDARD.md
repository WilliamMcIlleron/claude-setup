# The design floor

Set from a folder of reference sites and screenshots (`inspo/`, not included
here). **This is the minimum for every web surface Claude builds**: client
sites, demos, your own tools, dashboards. Better is welcome; below it is not done. It is a quality bar, not an
aesthetic: the look comes from a style in `STYLES.md`, chosen per job.

The test that sums it up: **put the screenshot next to the chosen style's
reference image. If it looks like the cheaper one, it is not finished.**

## What every reference shares (the floor)

1. **The image does the selling.** The first screen is led by one strong image:
   photography, a render, a product cutout, or (for dashboards) one
   photographic or illustrated panel among the data. Not an icon grid, not a
   gradient blob, not a stock illustration. If there is no good image, getting
   one is part of the job (`ASSETS.md`), not a reason to skip it.
2. **Real type contrast, from size and space, not weight.** On marketing pages
   the display size is at least 4x the body (for example 72 to 160px against
   15 to 17px); on dashboards and apps, 2.5 to 3x (40 to 56px against 13 to
   15px). Display weight is regular or medium (400 to 500) unless the style
   card says bold; heavy weight everywhere is what made the first restyle
   shout. One family carries the voice; a second does small text. Two families
   at most. Display type is tracked tight (-1% to -4%).
3. **One accent, and let it fill shapes.** A neutral ground (off-white, warm
   grey or near-black) plus a single accent. It may fill a few real shapes (the
   primary button, the active nav item, one large element) rather than only
   dots and hairlines. Status colours (red, green) only where they carry
   meaning.
4. **Room.** Desktop section padding of 96px or more, text measure of 60ch or
   less, and fewer elements per screen than feels safe. If a section needs a
   heading, three cards and a button to say one thing, cut it.
5. **A quiet second voice.** Small uppercase or numbered labels (`01 / 03`,
   `SCROLL TO DISCOVER`, `NYC. EST. 2022`) at 11 to 13px with open tracking, so
   the big type has something to contrast against.
6. **Surfaces by fill, not by outline.** Either no cards at all (the photo is
   the card), or soft panels with large radii (20 to 32px) told apart by fill.
   Hairline borders doing the layout's job are the clunky look to move
   away from. Outlines on small controls (an unselected pill, a round
   icon button) are fine and often right.
7. **One signature moment per page.** A single interaction worth noticing
   (scroll-scrubbed video, a hover that reveals, a parallax image, a counter),
   eased and short. Everything else stays still. `prefers-reduced-motion` turns
   it into a static state.
8. **Copy short enough to read at a glance.** A headline of 3 to 7 words, a
   supporting line under 25 words, and one call to action per screen.
   Placeholder or lorem text never ships. Page copy follows the same rules as
   copy you send (keep a voice file): no em dashes, exact numbers,
   no invented claims.

Plus the baselines from the global `CLAUDE.md` (375px with no overflow,
`focus-visible`, AA contrast, one `<h1>`, real alt text). Those still apply in
full.

## The clunky list: the floor's failure modes

If a screenshot shows any of these, it fails:

- Everything is the same size, or everything is bold.
- Every block sits in a bordered box; borders are doing the layout's job.
- Three or more competing colours, or a colour per category everywhere.
- A row of three icon cards that says "Fast / Reliable / Affordable".
- Centred everything, the same section repeated down the page.
- The default system font stack or Inter used alone, as a choice by omission.
- Emoji as UI, default drop shadows, gradient text as decoration.
- A hero with no image, or an image that could be anyone's. A generated hero
  passes only if it is prompted to this business's actual setting (its area,
  its kind of work, its kind of customer). Proof always uses real photos.
- Dense 14px mono or small type across a whole surface (instrument-panel look).
- A trust claim, testimonial, statistic or job photo that is invented. Never a
  design fix; see `ASSETS.md`.

## Build to the picture, not to these rules

These rules are a floor, not a description of the look. Before building, list
10 or more visible traits of the reference image (navigation shape, type
weight, how many panels, what the charts are, where light falls, how the
accent is used, small controls such as arrows and pagers). Carry every one or
name why not, but as a principle in our own design, not a copy: use the
project's real content, and skip the reference's signature details. A restyle that followed this file to the letter still missed its
reference on nine counts, because it never made that list.

Size panels to the real data. A panel that is mostly empty with the user's
actual content (an empty brief, a countdown at zero) fails, however good it
looks with sample data.

## The gate (run before calling any page done)

1. Screenshot at 1440x900 and at 375x812, above the fold and one full page.
2. Open the chosen style's reference image beside them, and tick off the
   trait list from above, one by one.
3. Score each of the 8 floor rules and the clunky list: pass, or the exact
   fix. Fix them all in one batch, re-shoot once. Two rounds at most, then
   report whatever still fails by name instead of polishing in a loop.
4. Show the owner the screenshots, not a description of them.

## Conversion still beats craft on client pages

For a business site, the floor sits under the conversion job, not above it. A
decorative element that neither informs nor converts the real visitor gets
cut, however good it looks. The call to action, phone number and proof stay
visible above the fold on mobile.
