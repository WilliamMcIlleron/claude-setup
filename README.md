# claude-setup

The skills, commands and design floor I run Claude Code with, plus a guide to
how they fit together. Several of these only make sense inside the setup around
them, so start with the guide.

- **[docs/GUIDE.md](docs/GUIDE.md)**: the whole setup, in depth. Read this first.
- [docs/overview.md](docs/overview.md): the two-page version.
- `skills/`: four skills I wrote.
- `commands/`: five slash commands.
- `design/`: the quality floor, asset rules and speed checklist the skills read.
- `templates/`: copy-paste starting files.

## What is in `skills/`

| Skill | What it does |
| --- | --- |
| `site-build` | Brief, style, asset plan, build, then a screenshot and Lighthouse gate against a written design floor. Nothing ships below it. |
| `taste-deep` | Reverse-engineers a site's design across many pages: scroll, hover, click, focus, mobile. Needs Node and Playwright; builds on the public [taste](https://github.com/senlindesign/taste-skill) skill. |
| `video-production` | A video workflow template: stack, track rules, measured style sheets, script and hook, shots and edit, with hard rules about spending and posting. |
| `content-week` | A weekly content pack: real numbers, results, trend scouting, a six-point gate, scripts, a shoot sheet. |

## What is in `commands/`

`/brief`, `/log`, `/capture`, `/week`, `/idea`. They read and write a notes
vault laid out as described in the guide. Replace `<vault>` with your own path.

## Install

Copy `skills/*` into `~/.claude/skills/` and `commands/*` into
`~/.claude/commands/` (or a project's `.claude/`). Put `design/` somewhere your
`CLAUDE.md` points at. Then read the guide for the folder layout the commands
expect.

## What is not mine

These skills call or build on third-party work, which is not included here:

- [taste-skill](https://github.com/senlindesign/taste-skill) (used by `taste-deep`)
- [impeccable](https://github.com/pbakaus/impeccable), [gstack](https://github.com/garrytan/gstack), [superpowers](https://github.com/obra/superpowers), [Agent-Reach](https://github.com/Panniantong/Agent-Reach), [RTK](https://github.com/rtk-ai/rtk)
- a hook-writing skill pack (`hook-master` and siblings, MIT, by Liam Johnston), called from `video-production` and `content-week`. Any hook-checking skill works in its place.
- [prompt-motion.com](https://prompt-motion.com): `video-production` includes a small script to search it; its prompts belong to their creators and are not included.

## License

MIT. See `LICENSE`.
