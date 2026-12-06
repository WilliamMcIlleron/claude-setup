---
description: Write today's log into the vault
argument-hint: [what you did, or leave blank and I'll ask]
---

Write today's log to `<vault>/7 - Logs/YYYY-MM-DD.md` using today's real date
(run `date`). If the file exists, append to it rather than overwriting.

If $ARGUMENTS is empty, ask three short questions and nothing more:
what got done, what got stuck, what's next. Then write.

If $ARGUMENTS has content, use it and only ask about something genuinely
ambiguous.

Also fold in what you actually saw this session - files changed, decisions made,
things discovered. You were there; don't make the owner re-narrate it.

Format:

```
DD-MM-YYYY HH:mm
Tags: [[<relevant tag>]]
Status:

# Log YYYY-MM-DD

**Mode:** <your operating mode today>

## Done
- Specific. "Fixed the hero overflow at 375px on the portfolio" not "worked on the site."

## Stuck
- What's blocking, and what would unblock it. Omit if nothing.

## Decided
- Decisions with reasons, so they don't get re-litigated in three weeks.
  Omit if nothing was decided.

## Next
- Carried into tomorrow. Be honest about what won't happen.

## References:
```

Link to real notes and projects with `[[wikilinks]]`.

If a decision made today contradicts something written in the vault or in a
project `CLAUDE.md`, update that file too and say which file you changed.

## Optional: a dashboard or capture queue

If you run a dashboard or phone-capture queue next to the vault (the author
does), this is where it plugs in. Before writing the log, read the dashboard's
state so the log reflects what is actually open, blocked and done. Treat each
card change that carries a written reason as a decision: record it under
**Decided** and update the note it bears on. Then file each unfiled capture into
the right vault note (open a neighbour first, match its format), mark it filed
only once it has actually landed, and leave anything ambiguous unfiled rather
than guessing. Keep the service token in a gitignored `.env`, never in the
command file. Skip all of this, and say so, if you have no such queue or it is
unreachable.
