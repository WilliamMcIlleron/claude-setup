# OpenMontage route

`OpenMontageInc/OpenMontage`: an agent-run video production pipeline (research,
proposal, script, scene plan, assets, edit, render), 81k stars, AGPL-3.0,
checked when written; re-check the licence. Read this file only when the video could go through it.
The tool's own contract lives in its repo (`AGENT_GUIDE.md`, `PROJECT_CONTEXT.md`);
this file says when the owner uses it and under what limits.

## 1. Decide whether it fits

Match the job to a pipeline. Where the job is not in the table, use the stack's
other tools (ffmpeg, Remotion, HyperFrames, Hedra) as before.

| Job | Pipeline | Track limits |
|---|---|---|
| Shorts cut from long footage you filmed | Clip Factory | Any track. Your own footage and, for a no-AI track, your own voice. |
| Edit footage of you talking | Talking Head | Any track. |
| Subtitle, translate or dub a finished video | Localization & Dub | Not a no-AI track (dubbing is a generated voice). |
| Software walk-through for a demo or client | Screen Demo | Client work. |
| Mood piece from stock footage, no narration | Documentary Montage ("use real footage only") | Personal brand and client ads only. A no-AI track: not without the owner's yes, stock is not your own footage. |
| Explainer, trailer or animation with generated visuals or voice | Animated Explainer, Cinematic, Animation | Client ads and personal brand only, AI visibly allowed. **Never a no-AI track.** |
| Avatar spokesperson | Avatar Spokesperson | Never a no-AI track. For a client, only with the client's written consent to a synthetic presenter. |

**Done when:** one pipeline is named, or the job is routed to the other tools,
and the track limit for it is written next to the video's brief.

## 2. Check it is installed

Clone it outside any synced folder (OneDrive, Dropbox). Create a Python 3.11
virtual environment in `.venv`, `pip install -r requirements.txt`, `npm install`
in `remotion-composer` (if it fails with `ERR_INVALID_ARG_TYPE`, `npx --yes npm
install`), copy `.env.example` to `.env`, and add **no API keys** until a job
needs one and the owner has said yes. With zero keys only a subset of its tools
works (analysis, subtitles, audio processing, screen recording, silence
cutting, reframing, caption burn); the rest need keys or a GPU. The repo pins
Python 3.11 and Node 22; on a newer Node, treat Remotion as unverified.

Confirm it works with the capability check from its README, using the venv
Python and `PYTHONUTF8=1` (the Windows console otherwise fails on non-ASCII tool
descriptions):
`python -c "from tools.tool_registry import registry; registry.discover(); print(len(registry.support_envelope()))"`.

**Done when:** the capability check prints, or the owner has said not to install.

## 3. Run it

Work from inside the OpenMontage folder so its own `CLAUDE.md` and director
skills load, and follow its Rule Zero: choose the pipeline, read the manifest,
run preflight, read each stage's director skill before that stage. Do not call
its tools with ad-hoc scripts.

Put the track's limits in the first prompt in plain words (for example "real
footage only, no generated visuals, no synthetic voice, your own audio"),
then read its proposal and decision log and confirm no stage uses a provider the
limits forbid before approving anything.

Its Remotion and HyperFrames composition stays as it generates it. Simple jobs
(captions on one clip, a single cut) are faster with ffmpeg and whisper.cpp
directly, so do not start a pipeline for them.

**Done when:** the render exists and its self-review output (ffprobe, frame
samples, audio levels, subtitle check) has been read.

## Hard rules

- **One spend rule with Hedra.** No key goes into `.env` and no paid provider
  (fal.ai, Kling, ElevenLabs, Suno, OpenAI, Google and the rest) is called
  without the owner's yes, listing each asset, why it cannot be real footage, the
  provider and the cost. The README's example costs ($1 to $5 a video) are the
  project's own figures, not a quote.
- **`.env` and client material never leave the machine.** No keys, client
  footage or unpublished work in a commit or a pasted chat.
- **AGPL-3.0.** Running it locally to make videos, including for clients, is
  fine; the licence covers the program, not the videos. Never copy its code
  into a client's site or host it as a service. Provider terms and Remotion's
  licence (free for individuals and very small companies, `[VERIFY]` on
  remotion.dev) are checked before client delivery.
- The no-AI, no-fake-customer and posting rules in `SKILL.md` apply unchanged;
  nothing it renders is posted without the owner seeing it.
