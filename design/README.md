# Design folder: what to read, and when

Every web build runs the `site-build` skill, which reads these in order.
**Precedence (set in the global `CLAUDE.md`):** the project's own `CLAUDE.md`,
then a style or profile the owner names, then nothing. There is no default
aesthetic.

| Step | File | It answers | Read it |
|---|---|---|---|
| 1. Floor | `STANDARD.md` | The minimum quality bar, what fails it, and the screenshot gate | every build |
| 2. Look | `STYLES.md` (yours; template in the guide) | Which look fits this subject and audience | before choosing a look |
| 3. Images | `ASSETS.md` | Real photos or generated, which model, how to ask before spending | before any image is made |
| 4. Build | `PERFORMANCE.md` | The speed checklist, static sites versus apps with a database | every build |

Not included here, because they are reference material rather than method:
reference screenshots (`inspo/`), a library of brand taste profiles, a folder of
about 280 component source files with an `INDEX.md`, and a launch checklist.
The pattern is what matters: the model searches the index **by intent** ("a
loading state", "hold to confirm"), not by component name, before it
hand-rolls an animation. It is a technique reference, not an aesthetic: reuse a
mechanism freely, ask before adopting a recognisable look.

## Where a rule lives (so it is written once)

- Quality bar and failure modes: `STANDARD.md` only. Styles defer to it where
  they disagree.
- Speed budget: `PERFORMANCE.md` only.
- Never fabricate proof (customers, reviews, job photos): `ASSETS.md` is the
  rule; `STANDARD.md` lists it as a failure.
- Accessibility and 375px baselines: the global `CLAUDE.md`, not repeated here.

## Adding to the folder

A new brand profile: run `/taste <url>` (or `/taste-deep` for a whole site),
which writes `{domain}.md` and `{domain}.json`. Never paste a profile into a
global config file: one that lived there once silently became the default look
for every project. A new rule goes in the one file above that owns it.
