# Craft notes: measuring an editing style

Hooks, story structures and filming defaults belong in your own track files
(they should come from your own results, not mine). This file keeps only the
part that is method: how to **measure** a reference reel instead of eyeballing
it, so an editing style sheet is numbers, not adjectives.

## Measuring a style sheet (SKILL.md step 3)

Pick reference reels by the outlier rule: views against the creator's own
median over reels 7 to 180 days old; 3x or more is an outlier; under 10 reels
is too small a sample. Study 2 or 3 reels of one format. Then measure:

```bash
ffmpeg -v error -y -i reel.mp4 -vf "fps=2,scale=270:480,tile=8x3:padding=4:color=black" sheet-%02d.jpg
ffmpeg -hide_banner -i reel.mp4 -vf "scdet=threshold=12" -an -f null - 2>&1 | grep -o "scd.time: [0-9.]*" | cut -d' ' -f2 > cuts.txt
ffmpeg -v error -y -i reel.mp4 -lavfi "showspectrumpic=s=3000x500:legend=0:scale=log:stop=11000" spectrum.png
```

- Seconds per shot = duration / (lines in `cuts.txt` + 1).
- Spectrogram: thin bright vertical stroke = click, wide low = boom, rising
  smear = whoosh, gap in the music band = beat drop. x = 3000 × t / duration.
- Zooms: face height as a share of the frame on about 10 tiles; jumps at cuts
  are reframes, jumps inside a shot are punch-ins. These are ceilings.
- Record captions (font feel, size, position, how words appear), layouts,
  hook (first 2 s), CTA (last 3 s), grade.
- Copy the sound and the cutting rhythm, not only the look. Swap any AI clips
  in the reference for real footage. Borrow the pattern, never the wording.

## GSAP comes with HyperFrames

HyperFrames (HeyGen, Apache-2.0) builds a video as HTML and drives its timeline with GSAP by default (README example: a paused `gsap.timeline` registered on `window.__timelines`); CSS, Lottie, Three.js, Anime.js and WAAPI also work. So for any HTML-to-video job, use GSAP inside HyperFrames; no separate install or decision. GSAP is free for commercial use under its standard licence; check gsap.com before shipping a product that competes with a no-code animation tool. Remotion jobs stay React and use its own animation helpers. Do not add GSAP to a normal client website for this: it costs 25KB or more and breaks the speed checklist.
