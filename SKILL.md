---
name: motion-reveal
description: Create or plan random-dot motion illusions, hidden animations, and pause-to-hide short videos. Use static images or animated masks to reveal animals, text, and shapes only during playback.
---

# Motion Reveal

Determine whether the creator wants ideas or a finished video. For ideas, provide a verifiable viewing challenge, action timeline, and spoiler-free caption. For videos, render, inspect, and deliver the local MP4. Communicate in the user's language.

## Choose a concept

Read [the idea menu](menu.md) when suggesting topics. Preserve IDs and present 3–5 distinct options suited to the creator. Include an opening line, hidden action, ending, and palette. Let the creator choose, combine, or rewrite ideas. Follow a selected idea directly.

## Design the challenge

Reveal the subject through motion from the start. Give viewers time to recognize it and a reason to replay. Keep answers out of cover images and filenames.

- Guess a word. Reveal some strokes first, complete the word after about one second, hold for two seconds, then remove strokes.
- Count jumps. Arrange two full jumps and a short feint. Count actual takeoffs.
- Find a second fish. A large fish crosses the frame, followed by a smaller fish swimming in the opposite direction.

Keep the subject hidden in individual frames. Deliver captions separately for a noise-only version. For interactive videos, place spoiler-free captions in a separate top region so they remain visible when paused. Add a reveal only when requested.

## Render

Requires Node.js 18.3+, FFmpeg with libx264 and ffprobe on PATH. No npm dependencies. Run scripts/render.cjs using its absolute path from the desired output directory. The output must be a new MP4.

```sh
node scripts/render.cjs --list
node scripts/render.cjs --idea pause --challenge en --palette aurora --out challenge.mp4
node scripts/render.cjs --idea word --challenge en --mask glyph.png --palette sunset --ending screenshot --out word.mp4
node scripts/render.cjs --mask action.mkv --size 1080x1920 --fps 60 --seconds 6 --dot 3 --speed 1 --out final.mp4
```

Interactive videos default to 8 seconds with three captions. Use --challenge en or zh. Choose --ending pause or screenshot to replace the last line. Without caption options the output is noise only. Palettes include classic, aurora, sunset, ocean and candy. Use --font to specify a local font when needed.

The bundled hop.mkv is a rabbit mask. Only pause, reverse, denial and count can use it directly. Other ideas require a matching --mask. Prepare a bright subject on black using a PNG or video. Extract alpha for transparent images. Preserve holes and align poses. Start with a subject 60–75% of frame width and details at least three dots wide.

Mask values 0–63 select stationary noise, 64–191 select left-moving texture, and 192–255 select right-moving texture. Use hard boundaries and a fixed seed. Width and height divided by dot size must both be even. Check the texture period and action cycle for seamless playback. The effect can be recovered by frame differencing and is unsuitable for privacy masking.

## Verify

Check reported dimensions, frame count, frame rate and active range. Inspect several encoded stills and motion differences, including transitions and the loop seam. Stills should show uniform noise and differences should reveal the expected subject. Increase subject size or stroke thickness if the outline breaks up. Check playback at phone size. Platform transcoding may blur dots. Deliver the original MP4 locally unless an upload is requested.
