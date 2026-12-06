# Assets: real photos first, Hedra where it fits

The floor's rule 1 says the image does the selling. This file is how a build
gets that image. **Use Hedra (or any image/video generator) for top-tier assets wherever it
suits the job.**

## Where each image comes from

| Situation | Source |
|---|---|
| Proof: a real job, product, team, premises, customer | **Real photos only.** Ask the owner or the client. Upscale or relight them if needed, never replace them. |
| Mood, atmosphere, a hero scene, textures, a concept | **Hedra** |
| A render of something not built yet (property, a product concept) | **Hedra**, labelled as a concept or illustration on the page |
| A brand with a no-AI promise | **No noticeable AI.** Real photos and real footage only; generate only private mock-ups that never get published. |
| A spec demo for a real business | Hedra for mood and hero; their own photos (from their site or socials) for proof. Say in the handover which images are generated, so they can be swapped before anything goes live. |

Never generate fake customers, testimonials, reviews, before-and-afters or job
photos presented as real. That is fabrication, whatever it looks like.

## Spending

The wallet is prepaid, so every generation costs real money. **Always ask the
owner before any generation, however small.** Check the balance first, then ask
once for the whole batch, listing for each item **what** it is (subject, shot,
size, where it is used), **why** it has to be generated rather than a real photo
or left out, and the **model and cost**, with the batch total and the balance
left after it. Generate only what is approved.

Draft cheaply, then render finals once the composition is right.

## Model picks (prices from the Hedra catalogue when written; they change)

Re-check with `list_models` if a pick has disappeared; the catalogue changes.

**Stills**
- Drafts and composition tests: `flux2-klein-9b` (1.1¢), `gpt-image-2.5-flare` low (about 1¢).
- Photoreal finals (people, rooms, food, landscapes): `imagen4` (5.7¢), `flux-11-ultra` (7.1¢) for large hero canvases.
- Keeping a product or character identical across a set: `nano-banana-2` (8¢ at 1K) or `flux-kontext` with a reference image.
- Images with type in them (poster headers, signage): `ideogram-v4-5` (6¢ medium).
- Logos and clean vector-style marks: `recraft-v3` (5¢).
- Upscaling a real or generated photo: `topaz-image-upscaler` (8¢ per 24MP).

**Motion** (charged per second, so keep clips to 4 to 6 seconds)
- Everyday image-to-video, such as a hero loop or a room camera move: `kling-25-turbo` (7¢/s at 1080p).
- Start and end keyframes for a controlled transition: `seedance-15-pro` (6¢/s at 1080p with no audio).
- A camera orbit or dolly through one still: `minimax-h3-max-camera-controls` (8¢/s at 768p).
- A flagship hero shot worth paying for: `veo-31` fast (13.7¢/s at 1080p with no audio).

## Prompt recipe for a web image

Write it as a photographer's brief: subject, setting, light, lens, mood, and
**where the empty space must be**, because the headline needs somewhere to sit.

> "Wide shot of a resort-style pool at dusk in a garden, warm
> underwater lights, still water reflecting a violet sky, shot on 35mm, soft
> film grain, calm and expensive. Large empty sky in the upper left third for
> a headline. No people, no text."

Match the chosen style's imagery line in `STYLES.md`. Generate 2 to 4 drafts,
pick one, then render it once at final quality.

## Into the page

- Stills: export WebP (and AVIF where it helps), at 2400px wide for heroes and
  1200px for tiles, with `srcset`, real alt text, and an explicit width and
  height.
- Video loops: H.264 MP4 plus WebM, muted, `playsinline`, a poster frame, and a
  static image under `prefers-reduced-motion`.
- Scroll-scrubbed sequences: `ffmpeg -i clip.mp4 -vf "fps=30,scale=1600:-1" -c:v libwebp -quality 80 frames/f_%03d.webp`,
  then draw them to a canvas on scroll.
- Keep the generation prompt next to the asset (`assets/README.md`), so a
  similar image can be made again later.

