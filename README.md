# RoadAware

**One AI System. Every Hazard.** AI-powered roadside hazard detection and driver warning infrastructure for highways.
Detect. Understand. Warn.

A static, single-page site: plain HTML, CSS and a little JavaScript, with no build step.

## Sections

1. Hero: "One AI System. Every Hazard."
2. The problem: four hazard types (stopped vehicles, wildlife, pedestrians, low visibility) and the 2024 road-death figures
3. Use cases: four concept clips and two AI-output simulations
4. How it works: pole, edge AI, LED warning, cloud, each with its current status
5. Prototype: what has been demonstrated and what will be validated
6. Warning logic (proposed): railway-style green / yellow / double yellow / red signals
7. Founder: Gyan Sharma
8. Contact: roadaware.contact@gmail.com

## Files

```
index.html      page markup
styles.css      styles (Plus Jakarta Sans + JetBrains Mono from Google Fonts)
script.js       copy-email button; only one video plays at a time
assets/         images and video clips
```

To replace an image or clip, overwrite the file in `assets/` and keep the same name.

## Run locally

```bash
python -m http.server 8000
# or
npx serve .
```

Then open http://localhost:8000.
