---
name: video-production
description: Use when the owner makes, edits, scripts or plans any video - personal-brand reels, a brand's own content, ads for a business client, hooks, captions, motion graphics, voiceover, or studying another creator's editing style. Loads the video stack, a measured style-sheet workflow, generated-shot and OpenMontage edit routes, and the track rules (for example, no AI on a no-AI brand, no fake customers).
argument-hint: "[what the video is for]"
---

# Video production

Video is a real track, not a side interest. Engage with it fully. This skill is
a **template**: the tracks, notes and file paths below are placeholders to point
at your own. Keep the structure.

## 1. Load the stack

Read your video-stack note (tools, licences, what is installed, the rules).
Check what is actually installed (`ffmpeg -version`, `yt-dlp --version` and so
on) instead of trusting the note, and install a missing tool only after the
owner says yes.

**Done when:** you know which tools are on this machine and which rules apply to this video.

## 2. Name the video

Write down what it is for (which track or client), the platform and its aspect
ratio (9:16 for reels), the length, and the one thing a viewer should do after
watching. Then read that track's own rules:
- A brand with a promise (for example "no noticeable AI"): its handoff note and
  every memory about it.
- Personal brand: its playbook and the list of facts you may use.
- Client ads: your sales-model note.

Check the operating mode in your `CLAUDE.md` (for example HOLIDAY, TERM, EXAM)
and size the job to it.

**Done when:** those lines are written and the track's files are read.

## 3. Style sheet

If there is no approved editing style sheet for this channel or client yet,
offer to make one from 2 or 3 reels the owner names. **Measure them rather than
eyeball them**, using [CRAFT.md](CRAFT.md) (cuts per second, contact sheets,
spectrogram, zooms). The owner approves the sheet, and every edit after that
follows it. Keep the sheets next to the project.

**Done when:** an approved sheet exists, or the owner has said to skip it.

## 4. Script and hook

In this order: pick the key visual (the real shot that shows the idea; none
means rethink the video), then a structure from your own track notes, then the
script, then run a hook-checking skill on the opening (this repo's author uses
`hook-master` and `four-failures-check`, third-party skills; any equivalent
works). Pass the track's limits into it.

**Done when:** the script exists and its hook has been checked, with every fact
traceable to the owner, the track's files, or a record they point to. Anything
else is `[VERIFY]`.

## 5. Shots, then the edit

Shots: real footage first. A generator (this repo uses Hedra) can make hooks,
mood clips and camera moves on real photos; keep the model picks and the
spending rule in your `design/ASSETS.md`. Edit: storyboard first, then render
with the stack. If the job is clips cut from long footage, footage-led editing,
a screen demo or a stock-footage montage, read [OPENMONTAGE.md](OPENMONTAGE.md)
before choosing the tool. Captions come from whisper.cpp, timed to the word.
Without an approved style sheet, use your own production defaults.

**Motion graphics and animated explainers (client ads, personal brand, outreach
pieces).** Before writing a prompt from scratch, find two or three close
references on prompt-motion.com, a free library of Claude-made motion videos,
each entry showing its exact prompt, the model and the stack. Use plain HTTP,
not a browser, via `prompt_motion.py` in this folder:
- `python -I prompt_motion.py refresh` builds the local index
  (`prompt-motion-index.tsv`, not included: it is the creators' data). It takes
  a few minutes.
- `python -I prompt_motion.py search WORDS` searches it. Every word must match,
  so try one or two words at a time.
- `python -I prompt_motion.py get SLUG` prints one entry's full prompt. Always
  `get` the two or three you pick: the index only holds the start of each
  prompt, and some entries are follow-up edits.

A prompt is a starting structure, not a finished piece. Personalise every output
to the client (their name, brand colours, real numbers, real screenshots), never
a template with a name swapped in. Prompts and videos belong to their creators
and are credited on each entry: never post an entry's video as yours, and credit
the creator if a prompt is used close to as written. Not for a no-AI brand.
After each render, look at your own exported frames and fix dead space,
overlaps and off-beat cuts, then render again, until a pass finds nothing.

Hard rules:
- **Ask before any paid generation, or any paid OpenMontage provider**, listing
  for each shot what it is, why it can't be real footage, and the model and cost.
- A no-AI brand: no generated visuals, voices or characters in anything posted.
- Client ads: no fake customers, reviews or jobs.
- Voice cloning only of the owner's own voice, or with written consent.
- Nothing is posted, scheduled or sent without the owner's yes.

**Done when:** a rendered file exists, and the owner has seen it before anything is posted.
