# How I run Claude Code

A short tour of my setup: what each piece does, why it is there, and where to get it. Everything public is linked, and the templates at the end are yours to copy. Nothing here needs my files.

## The idea in one paragraph

Claude Code is only as good as what it knows before you type. So I keep the setup small and layered: one short global file for how I work, one project file per repo for what that repo is, a memory folder for things it should never relearn, and a set of skills that each force one process (build a site, write a hook, review a PR). The model is the same for everyone. The setup is what makes the output mine.

## 1. CLAUDE.md files (the briefing)

Two layers, both plain markdown that loads every session.

- **Global `~/.claude/CLAUDE.md`**: how I want to be worked with. Design floor, baselines (mobile at 375px, focus states, reduced motion, contrast), budget rules, tone. About 60 lines. If it is not true in every repo, it does not go here.
- **Project `CLAUDE.md`**: what this repo is, who it is for, current status, and the rules that bite here. Loaded only when I work in that repo.

Rules I keep to: no dates or status snapshots in them (they rot), one home per rule, and push back instead of agreeing. A bloated CLAUDE.md is worse than none, because the model follows all of it equally.

## 2. Memory

Claude Code keeps a folder of small memory files plus an index. Each file is one fact: a correction I gave, a decision, a rule and the reason behind it. The index is one line per file. This is what stops me repeating "no, not that" across sessions. Corrections go in the same day.

## 3. Skills (the part that matters most)

A skill is a folder with a `SKILL.md` that tells Claude how to do one kind of job. I have about 60. The ones I lean on:

| Job | What the skill does |
| --- | --- |
| Building any website | `site-build` is my own. Brief, then a style choice, then an asset plan, then build, then a screenshot gate against a written quality floor. Nothing ships below the floor. |
| UI design and polish | [impeccable](https://github.com/pbakaus/impeccable) for critique, polish, typography, motion and layout passes. |
| Design taste | [taste-skill](https://github.com/senlindesign/taste-skill) reverse-engineers a site's design into tokens and reasons. I wrote `taste-deep` alongside it: a multi-page version that scrolls, hovers and records states. |
| Short-form video hooks | `hook-master`, a third-party MIT pack by Liam Johnston (I did not write it): find why viewers swipe, write the hook in six formats, check the first three seconds, then rank the fixes. |
| Reading platforms | [Agent-Reach](https://github.com/Panniantong/Agent-Reach) for reading YouTube transcripts, Reddit, X and others when normal fetch fails. |
| Planning, QA, review, shipping | [gstack](https://github.com/garrytan/gstack) (plan reviews, QA, browser, ship). |
| Process discipline | [superpowers](https://github.com/obra/superpowers) (brainstorm before building, debug systematically, verify before claiming done). |
| UI/UX reference | [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). |

**Writing your own is the real upgrade.** The pattern: a one-line description that says exactly when it fires, then numbered steps, then the checks it must pass. My `site-build` skill is about a page long and it changed the quality of every site I produce, because the floor is written down instead of remembered.

## 4. A design library the model reads on demand

A `design/` folder in my main repo holds: a minimum quality bar, a menu of named styles, reference screenshots, and about 280 files of real component source with an index. The rule is that the model searches the index by intent ("a loading state", "hold to confirm") before hand-rolling anything. It is a technique reference, not an aesthetic, so it never forces a look.

## 5. Plugins and tools

- [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official): the official marketplace.
- [cloudflare/skills](https://github.com/cloudflare/skills): Workers, Pages, wrangler, agents. My sites and small backends run on Cloudflare.
- **MCP servers** I use: Playwright (browser testing), Cloudflare (docs and builds), Google Drive, Gmail and Calendar (read and draft only, never send unasked), and Hedra for AI video, image and audio.
- [RTK](https://github.com/rtk-ai/rtk): a CLI proxy hooked in before every shell command. It trims noisy output (git, builds, tests) so far fewer tokens go to logs. Worth it on any plan with limits.

## 6. Hooks and settings

A hook is a command Claude Code runs on an event. Mine: RTK before every Bash call, and a small timeline logger when a session stops. I also keep a `skillOverrides` block that switches off built-in skills I never use, so the skill list stays short and the right one gets picked.

## 7. How I actually work with it

1. **Plan first on anything big.** Brainstorm, then a written plan, then build. Skipping this is where most wasted tokens go.
2. **One session launches agents.** Two sessions starting the same job duplicates work and collides on shared browsers. I cap parallel agents at three.
3. **Background jobs for long work**, with a rule that each ends with a report: what changed, where it lives, what to run next.
4. **Verify before saying done.** Run it, screenshot it, check the live page. "Deployed" is not "live".
5. **Never send on my behalf.** Draft, show, wait. Same for anything touching money or the public.
6. **Keep output small.** Pipe long logs through `tail`, never paste full snapshots, clear the context after each finished task.

## 8. How my folders are laid out

Three places, each with one job, and an index that says which note to open so Claude never has to browse.

```
Desktop/
  hub/                      the operations repo. Claude Code runs from here.
    CLAUDE.md               the operator brief (who I am, modes, standing rules)
    .claude/
      commands/             slash commands: brief, log, capture, week, idea, push
      skills/               skills that only matter in this repo
    design/                 quality floor, style menu, references, 280 components
    scripts/                small automation
    social/  outreach/      working folders, each with its own CLAUDE.md
  Projects/                 the code. One folder per project.
    <project>/
      CLAUDE.md             what it is, rules that bite here
      HANDOFF.md            "read me first" for a fresh session
      BUDGET.md  BRAND.md  DESIGN.md  PRODUCT.md   only where they earn their place
    templates/              starter projects I clone
    _archive/               killed projects, kept for the lesson
  Obsidian Vault/           thinking, plans, notes (a private git repo)
    1 - School/  2 - Career/  3 - Tags/
    4 - Indexes/            Vault Index + Projects Index: the entry points
    5 - Templates/          note skeleton
    6 - Notes/              strategy, ideas, decisions
    7 - Logs/               one file per day
  School/                   raw source files, one folder per subject
```

Four rules make it work:

1. **Index first, the one note second, nothing third.** Claude opens the index, picks one note, and stops. It never opens a folder "to see what is in it".
2. **Say where an answer would live before searching.** Name the one to three likeliest places, search those, widen one step at a time, and report what was covered. A search that timed out proves nothing.
3. **A project's own `CLAUDE.md` beats memory.** Loaded only when you touch that repo.
4. **Killed projects go to `_archive`, never deleted.** The reason it died is written down, so the same idea does not return disguised.

The vault is a git repo with a private remote. Claude commits and pushes after each real piece of work, so a bad edit or a lost machine costs nothing. It never deletes a note: it empties it, or moves it, and says why.

## 9. Templates (copy these)

Replace everything in `<angle brackets>`. Keep each file short. If a line is not true in every session, it does not belong in the global file.

### Global `~/.claude/CLAUDE.md`

```markdown
# Global instructions

Loaded in every session, every repo. Keep it small.

## Design
A floor always; a look chosen per job. Every web build runs the `site-build`
skill. `<path>/design/STANDARD.md` is the minimum quality bar. The look is
never a default: project CLAUDE.md, then a style I name, then offer the two
best fits from `STYLES.md` and ask.

## Baselines (not taste, always apply)
Mobile responsive, no horizontal overflow at 375px. `focus-visible` outlines on
every interactive element. `prefers-reduced-motion` respected. AA contrast on
all text. One `<h1>` per page. Real alt text on every image.

## Working style
<Budget-conscious / scope-disciplined / whatever is true for you.>
Quote rough scope before large work. Ask before building past the request.
Flag risks unprompted. Give complete runnable code. After each chunk say what
changed and how to test it. No flattery. Direct pushback with reasons.

## How I decide
<One honest paragraph on when you stall and what Claude should do about it.>
```

### Project `CLAUDE.md`

```markdown
# <Project name>

<One paragraph: what it is, who it is for, what "done" means.>

## Status
<Live / paused / killed. Link to the one note that is authoritative.>

## Rules that bite here
- <Rule>, because <reason>.
- <Rule>, because <reason>.

## Commands
- Run: `<cmd>`    Test: `<cmd>`    Deploy: `<cmd>`

## Do not
- <The mistake a fresh session would make.>
```

### `HANDOFF.md` (so a fresh session starts warm)

```markdown
# <Project>: handoff for a new session

Written <date> at the end of a long session. Read this first, then <BUDGET.md>.

## How I want to work with you
- <Read what I paste, say what it means plainly, draft my reply as points.>
- <Recommend, do not give a menu. Push back with reasons.>
- <Never send anything on my behalf unless I say so for that message.>

## The business in one paragraph
<What it sells, to whom, how it makes money.>

## Where things stand
<Newest first. Mark the date. Where two notes disagree, say which wins.>

## Open items
- [ ] <Next action, with an owner and a date if there is one.>
```

### Memory file and index

```markdown
---
name: <short-kebab-case-slug>
description: <one line, used to decide relevance>
metadata:
  type: user | feedback | project | reference
---

<The fact.>

**Why:** <the reason, so edge cases can be judged>
**How to apply:** <when this should change what Claude does>
```

The index (`MEMORY.md`) is one line per file: `- [Title](file.md) - hook`. Save a correction the same day you give it. Update an existing file before creating a new one.

### `SKILL.md`

```markdown
---
name: <skill-name>
description: Use when <the exact situation>. Runs <the process> so <the result>.
---

# <Skill name>

## When this fires
<Two or three concrete triggers. Say what it is NOT for.>

## Steps
1. <Read X first.>
2. <Make the decision that is mine to make: ask me.>
3. <Do the work.>
4. <Check it against the floor below. If it fails, fix and re-check.>

## Checks (must be able to fail)
- <A check specific enough that a screenshot or a command can fail it.>

## Never
- <The shortcut that wastes the job.>
```

The `description` line decides whether the skill fires, so write it as a trigger, not a summary.

### Slash command (`.claude/commands/<name>.md`)

```markdown
---
description: <what it does, one line>
argument-hint: <what to type after it>
---

Take $ARGUMENTS and <do the job>. This is a fast path: do not turn a one-line
input into a research project.

1. <Decide where it belongs / what it needs.>
2. <Prefer appending to an existing note over creating a new one.>
3. <Link related notes with [[wikilinks]]; a link to a missing note marks a gap.>

Reply with one line: what you did and where. If you had to guess, say which way.
```

Mine: `/brief` (what is live, blocked, due today), `/log` (write today's log), `/capture` (file a thought in the right place), `/week` (weekly review), `/idea` (run a venture idea through questions before any code), `/push` (refresh the dashboard).

### Vault note (`5 - Templates/Full Note.md`)

```markdown
<YYYY-MM-DD>
Tags: #<tag>
Status: <draft | active | done | parked>

# <Title>

<Body.>

## References:
- [[<related note>]]
```

### Daily log (`7 - Logs/YYYY-MM-DD.md`)

```markdown
# <YYYY-MM-DD>

## Done
- <What got finished.>

## Stuck
- <What blocked, and what would unblock it.>

## Next
- <The first thing tomorrow.>

## Decisions
- <A call made, and the reason.>
```

### Design floor (`design/STANDARD.md`, outline)

```markdown
# The design floor
Minimum for every web surface. A quality bar, not an aesthetic.

The test: put the screenshot next to the chosen style's reference image.
If it looks like the cheaper one, it is not finished.

1. The image does the selling: one strong image leads the first screen.
2. Real type contrast from size and space: display at least 4x body size.
3. <Spacing, colour, motion rules, each with a number in it.>
4. <What counts as slop here: icon grids, gradient blobs, stock illustration.>
```

The numbers are the point. "Clean and modern" cannot fail; "display at least 4x body" can.

## 10. Start here (30 minutes)

1. Write a 30-line global `CLAUDE.md`: tone, your quality baselines, your budget rules.
2. Install [superpowers](https://github.com/obra/superpowers) and [impeccable](https://github.com/pbakaus/impeccable). Use them on a real task, not a demo.
3. Write one skill of your own for the job you repeat most. Make its checks specific enough to fail.
4. Add [RTK](https://github.com/rtk-ai/rtk) if you hit usage limits.
5. After each correction you repeat twice, save it to memory.

That order matters. Most of the gain is in steps 1 and 3, and neither costs anything.

## 11. Let your Claude set this up for you

Open Claude Code in an empty folder you will use as your base. Attach this PDF (or paste its text), then paste everything in the box below as your first message.

```text
I attached a guide to a Claude Code setup (layered CLAUDE.md files, memory,
skills, slash commands, a notes vault, a design floor). Set up as much of it as
you can for ME, and guide me through the parts only I can do. Work in this
order and stop at each CHECKPOINT for my OK.

RULES
- Never overwrite an existing file: if one exists, show me a diff and ask.
  Back up anything you change.
- Ask before installing anything, running a script from the internet, spending
  money, or touching accounts. Explain each in one plain sentence first.
- Never put passwords, API keys or tokens in any file. If a step needs one,
  tell me exactly where to get it and where it goes.
- Do not invent details about me. If you don't know, ask.
- Keep every file short. If a line isn't true in every session, it goes lower.

STEP 1: INTERVIEW (ask all at once, max 8 questions)
My work and goals, the budget I have, my usual tools and OS, what I repeat
most often, how I want to be spoken to, what I must never do without asking
(sending, spending, posting), and whether I want a notes vault.
CHECKPOINT: read my answers back in 5 lines.

STEP 2: CHECK THE MACHINE
Detect my OS, Node, Python, git and GitHub CLI. Tell me what is missing and
how to install it. Don't install without asking.

STEP 3: CORE FILES
Create, from the guide's templates: a global ~/.claude/CLAUDE.md (about 30
lines: tone, quality baselines, budget rules, how I decide), one project
CLAUDE.md for my base folder, and a memory folder with an index.
CHECKPOINT: show me the files, then save.

STEP 4: FOLDERS
Create my base folder layout: a projects folder, and (if I said yes) a notes
vault with 1 - School/Work, 4 - Indexes, 5 - Templates, 6 - Notes, 7 - Logs and
a Vault Index. Make the vault a private git repo. Never make it public.

STEP 5: ONE SKILL AND TWO COMMANDS
Write one skill for the job I repeat most (trigger-style description, numbered
steps, a "Done when" check on each), plus /brief and /log commands matched to
my vault. Run the skill once on a real task of mine to test it.

STEP 6: PLUGINS
Suggest, don't install, the public tools from the guide that fit me
(superpowers, impeccable, Cloudflare skills, RTK). Install only the ones I
approve, then confirm each works.

STEP 7: DESIGN FLOOR (only if I build websites)
Write a design/STANDARD.md as numbers that can fail (type sizes, spacing,
contrast, one signature moment per page), plus a speed checklist.

STEP 8: WHAT ONLY I CAN DO
Give me a numbered list of the manual steps left (logins, accounts, keys,
sharing settings), each with the exact place to click or type.

FINISH
Verify everything you created exists, list it in a short table, say what you
skipped and why, and tell me the first thing to do tomorrow.
```

Expect about 20 to 30 minutes. Answer Step 1 honestly: most of the value comes from how specific your answers are. If something looks wrong at a checkpoint, say so and your Claude will redo it before moving on.
