# The whole setup, in depth

This is how I run Claude Code day to day, and why each piece exists. The skills
and commands in this repo only make full sense next to the files they read, so
this guide describes those files too. Everything here is plain markdown and a
few small scripts. Nothing needs a paid tool beyond Claude itself.

## 0. The principle

Claude Code starts every session knowing nothing about you. The output is only as
good as what it can load, and what it loads is limited by context and cost. So
the setup has one job: **put the right small thing in front of the model at the
right moment, and keep everything else out.**

That gives five layers, from always loaded to loaded on demand:

| Layer | Loaded | Holds |
| --- | --- | --- |
| Global `CLAUDE.md` | every session | how I work, quality baselines, a few standing rules |
| Project `CLAUDE.md` | only in that repo | what the repo is, rules that bite there |
| Memory | index every session, files when relevant | corrections and decisions that should never be relearned |
| Skills | description always, body when it fires | a repeatable process with checks |
| Notes (the vault, design library) | only when an index points to one note | everything else |

If something is true in every session, it goes high. If it is only true for one
job, it goes low. Most mistakes come from putting low things high.

## 1. The folder layout

```
Desktop/
  hub/                 operations repo. Claude Code runs from here.
    CLAUDE.md          the operator brief
    .claude/commands/  slash commands
    .claude/skills/    skills that only matter here
    design/            quality floor, asset rules, speed checklist, references
    scripts/           small automation
  Projects/            the code, one folder per project
    <project>/CLAUDE.md, HANDOFF.md, BUDGET.md ...
    _archive/          killed projects, kept for the lesson
  Vault/               notes (a private git repo)
    1 - School  2 - Career  3 - Tags  4 - Indexes  5 - Templates  6 - Notes  7 - Logs
~/.claude/             global config, global skills, memory
```

Three rules keep it usable:

1. **Index first, the one note second, nothing third.** `4 - Indexes` has a vault
   index and a projects index. Claude opens an index, picks one note, and stops.
   It never opens a folder "to see what is in it".
2. **Say where an answer would live before searching.** Name the one to three
   likeliest places, search those, widen one step at a time, and report what was
   covered. A search that timed out or found nothing proves nothing, and Claude
   says "I searched X and Y" rather than "there is nothing on X".
3. **A project's own `CLAUDE.md` beats anything remembered.** Load it only when
   touching that repo. Killed projects live in `_archive` with the reason they
   died written down.

## 2. The operator brief (`hub/CLAUDE.md`)

The hub `CLAUDE.md` is a one-page brief for an operator persona. It holds, in
this order:

- **Who the work is for and what they are trying to do.** Goals, constraints,
  budget. If budget is a constraint, say so: it changes every recommendation.
- **Operating modes.** Capacity swings with the calendar, so the brief defines
  modes (mine are crunch, normal term, and holiday) and what each means for the
  size of work Claude may propose. A small file (`atlas-mode.json`) lets me set
  the mode by hand, and it overrides the calendar. Claude reads it first.
- **The map.** One paragraph on where things live (see section 1).
- **Standing rules.** The ones that cost something when broken:
  - never send anything on my behalf without a yes for that message
  - never fabricate: no invented statistics, deadlines or names; mark `[VERIFY]`
  - work on `main`, commit as you finish a piece of work, never force-push
  - run new venture ideas through `/idea` before any code
  - copy that I will send goes through a voice file first
- **Voice.** Direct, no flattery, push back with reasons.
- **Token discipline.** Never paste full browser snapshots or raw build logs;
  pipe verbose output through `tail`; clear context after each finished task.

Rules that are about *taste* (how a site should look) do not go here. Taste goes
in the design folder, so it can change without touching the operating rules.

A global `~/.claude/CLAUDE.md` sits above this and carries only what is true in
every repo: the design process, the baselines, the working style, and how I tend
to stall on decisions (so Claude can say so plainly).

## 3. Memory

Claude Code keeps a memory folder per project: one small file per fact, plus an
index (`MEMORY.md`) with one line per file. Each file has a name, a one-line
description used to decide relevance, a type, the fact, and two lines:
**Why** (so edge cases can be judged) and **How to apply**.

What goes in: corrections ("no, not that"), confirmed approaches, decisions with
their reasons, and pointers to where something lives. What does not: anything the
repo already records (code structure, git history) and anything that only matters
to one conversation.

Habits that make it work:

- Save a correction the same day, before it is repeated.
- Update an existing file rather than creating a near-duplicate.
- Delete a memory that turns out wrong. Stale memory is worse than none.
- Treat a recalled memory as a claim to check. If it names a file or a flag,
  verify it still exists before acting on it.
- Several of my memory files are lessons from a mistake: a tracker that lagged
  reality, a "deployed" site that was not live, a search scope that was too wide.
  The rule "verify state before claiming" exists because of those.

## 4. The vault and the daily loop

The vault is an Obsidian folder that is also a **private git repo** with a remote.
Claude commits and pushes after each real piece of work, so a bad edit or a lost
machine costs nothing. It never deletes a note: it empties or moves it and says
why. Notes follow one format: a date line, `Tags:`, `Status:`, an H1, the body,
and `## References:` with `[[wikilinks]]`. A link to a note that does not exist
yet is fine: it marks a real gap.

Five slash commands run the loop (they are in `commands/`):

| Command | When | What it does |
| --- | --- | --- |
| `/brief` | start of day | Reads the last two or three logs, then outputs: mode, carried-over items, at most three things for today sized to the mode, dated things approaching, and one thing I keep avoiding. Fits one screen. |
| `/log` | end of day | Writes `7 - Logs/YYYY-MM-DD.md`: done, stuck, decided, next. Folds in what Claude saw this session so I do not re-narrate. |
| `/capture` | any time | Files a one-line thought into the right note. Prefers appending to an existing note over creating a new one. |
| `/week` | weekly | Where the hours went per track, what shipped, what slipped (push to kill anything carried two weeks), a business reality check, next week's three things, then the content pack. |
| `/idea` | before building anything new | Runs an idea through a written filter before any code exists (section 7). |

Two design choices matter. First, `/brief` begins by running `date`: planning from
a stale log instead of the clock once produced a Monday brief on a Sunday night.
Second, `/week` forces the honest number: zero outreach for two weeks means the
business is stalled on sending messages, not on strategy, and it says so.

## 5. Skills: the part that matters most

A skill is a folder with a `SKILL.md`. Its frontmatter `description` decides
whether it fires, so it is written as a trigger ("Use before building any
website...") not a summary. The body is numbered steps, each ending in a
**Done when:** line that is specific enough to fail.

### How `site-build` chains the design folder

`site-build` is the clearest example of a skill that depends on a setup:

```
site-build (process)
  1. Brief            reads the project CLAUDE.md
  2. Style            reads design/STANDARD.md + design/STYLES.md, asks which look
  3. Asset plan       reads design/ASSETS.md, asks before any paid generation
  4. Build            reads design/PERFORMANCE.md, searches the component index by intent
  5. Gate             screenshots at 1440x900 and 375x812, scores STANDARD.md, runs Lighthouse
  6. Report           screenshots, style used, which images are generated, spend
```

The three design files each own one thing, written once:

- `STANDARD.md`: the **floor**. A minimum quality bar written as numbers so it can
  fail ("display type at least 4x body", "section padding 96px or more", "headline
  of 3 to 7 words", "one signature moment per page"). Plus a list of what counts as
  slop. The sum-up test: put the screenshot next to the style's reference; if it
  looks like the cheaper one, it is not finished.
- `STYLES.md`: a **menu**, not a default. Each card names a look, its fonts and
  colours, its signature move, when it fits, and a reference image. The look is
  chosen per job: project `CLAUDE.md`, then a style the owner names, then the two
  best fits offered for a choice. See `templates/STYLES.md`.
- `ASSETS.md` and `PERFORMANCE.md`: real photos for proof, generated assets for
  mood, never fabricated customers; the speed checklist with Lighthouse pass lines.

A "floor always, look per job" split is the idea worth copying: the floor never
changes, the look always does.

### The other skills here

- **`taste-deep`** is a script plus a method. `deep.mjs` drives a browser through a
  site (six to eight pages by template type), scrolls with real wheel events,
  hovers and clicks menus, tests focus states, checks mobile, and writes
  measurements and screenshots. `sheet.py` builds contact sheets and
  `summarize.mjs` writes a compact summary. Claude then reads the summary and a
  few sheets and writes a profile: design tokens plus the reasons behind them.
  Honesty rules are part of the skill: say "sampled" not "all", report blocked
  pages instead of evading, never submit forms.
- **`video-production`** is a template. It forces: load the stack, name the video
  and its track rules, measure an editing style sheet from reference reels
  instead of describing it, script and hook-check, then shots and edit, with hard
  rules (ask before paid generation, no fake customers, nothing posted without a
  yes). `CRAFT.md` holds the ffmpeg commands for measuring a reel;
  `OPENMONTAGE.md` is a routing table for an open-source video pipeline.
- **`content-week`** turns the week into a content pack: real numbers first,
  results against your own median (3x median is an outlier, under ten posts is
  "too early"), trend scouting in four lanes, a six-point gate every idea must
  pass, then scripts, one shoot sheet and calendar rows.

### Writing your own

1. Pick the job you repeat most and do it by hand once, noting where Claude went
   wrong.
2. Write the description as a trigger. Say what it is not for.
3. Number the steps. End each with a check that can fail.
4. Put reference material in files next to `SKILL.md` and link to it, so the
   skill stays short.
5. Add a short **Never** list from real mistakes.
6. Run it on a real task. Every time Claude has to be corrected, move the
   correction into the skill.

## 6. Dependencies between pieces (so nothing surprises you)

| Piece | Needs |
| --- | --- |
| `site-build` | the `design/` folder; a browser skill or the Playwright MCP for screenshots; Node for Lighthouse |
| `taste-deep` | Node and `playwright-core` (`npm i playwright-core` in `scripts/`, then `npx playwright install chromium`); Python for `sheet.py`; the public `taste` skill for reference files |
| `video-production` | ffmpeg, yt-dlp, whisper.cpp; a hook-checking skill; optionally OpenMontage; optionally an image/video generator MCP |
| `content-week` | a folder of your rules files (playbook, voice, facts), a watchlist, and a hook-checking skill |
| `/brief` `/log` `/capture` `/week` `/idea` | the vault layout in section 1 and its two indexes |
| `/idea` | an `Idea Filter.md` note (outline in `templates/idea-filter.md`) |

## 7. The idea gate

New venture ideas are the highest-risk moment, especially right after a project
dies. `/idea` exists to slow that moment down. It reads a written filter note,
checks the log of past ideas for anything close under any name, forces a
one-sentence shape (who has the problem, what they do today, what they would
pay), and runs two disqualifiers: did the problem come first or the thing to
build, and is this a tarpit (a common, easy-looking problem that is still
unsolved, which needs a named reason before it is accepted). It never scores out
of ten, because a number invites arguing with the number. It ends in one of three
verdicts, always with one concrete action with a number and a date, and appends
the run to an idea log so a repeated idea is caught the second time it returns
wearing different clothes.

Question zero, before any of it: **does the buyer have a budget line and a
mandate covering this?** Both halves, or it is dead.

## 8. Plugins, MCP servers, hooks

- **Plugins:** the official marketplace, Cloudflare's skills, and superpowers
  (brainstorm before building, debug systematically, verify before claiming done).
- **MCP servers:** a browser (Playwright), docs search, file and mail connectors
  in read-and-draft mode only, and an image/video generator. Each has a spending
  or sending rule written next to it.
- **Hooks:** a command run on an event. Mine rewrites noisy shell output through a
  proxy before it reaches the model (large token savings on git, test and build
  output), and logs a timeline when a session stops.
- **`skillOverrides`:** switch off built-in skills you never use, so the list stays
  short and the right one gets picked.

## 9. How I work with it

1. **Plan first on anything big.** Brainstorm, then a written plan, then build.
2. **One session launches agents.** Two sessions starting the same job duplicates
   work and collides on shared browsers. Cap parallel agents at three.
3. **Long work runs as background jobs** that end with a report: what changed,
   where it lives, the next command.
4. **Verify before saying done.** Run it, screenshot it, check the live page.
   "Deployed" is not "live".
5. **Ask before spending and before sending.** Paid generation, outreach, posting:
   list what and why and the cost, then wait.
6. **Say what the number is for.** When a decision stalls, ask what external signal
   is being waited for, or say plainly that more research is substituting for a
   call only the owner can make.

## 10. Build it in this order

1. A 30-line global `CLAUDE.md`: tone, baselines, budget rules. (`templates/`)
2. superpowers installed; use it on a real task.
3. One skill of your own for the job you repeat most.
4. A design folder with a floor written as numbers.
5. The vault, two indexes, and `/brief` + `/log`.
6. Memory, saved the day you give each correction.
7. Add the rest only when a real task asks for it.

Most of the gain is in steps 1, 3 and 4, and none of them cost money.
