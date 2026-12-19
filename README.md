# Motion Reveal

[Main Gate homepage](https://main-gate-arh.pages.dev/) · [Watch the YouTube Short](https://youtube.com/shorts/NXEI3QE2W8g)

Create random-dot animations with subjects visible during motion and hidden in paused frames.

## Interactive experiment

[Explore The Lake](https://main-gate-arh.pages.dev/lake-world/) · [Watch the clue film](https://main-gate-arh.pages.dev/lake-world/clue.mp4) · [Download MP4](examples/lake-world/clue.mp4)

The example includes a browser-based encrypted reveal and a vertical clue film.

## Install

Copy this repository into your agent's skills directory as `motion-reveal`. The entry point is `SKILL.md`.

## Render locally

Install Node.js 18.3+ and FFmpeg with libx264 and ffprobe on PATH.

```sh
node scripts/render.cjs --list
node scripts/render.cjs --idea pause --challenge en --palette aurora --out challenge.mp4
node scripts/render.cjs --mask action.mkv --seconds 10 --out animation.mp4
```

The included sample mask is a hopping rabbit. Other subjects require a bright-on-black image or video mask. See [SKILL.md](SKILL.md) for details and [menu.md](menu.md) for ideas.

The renderer supports English and Chinese captions. Output files must not already exist.




## License

Released under the [MIT License](LICENSE). Copyright © 2026 zhhwang168.

