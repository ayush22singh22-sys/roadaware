# RoadAware

**One step ahead of accidents.**

RoadAware is an intelligent highway-safety concept built around solar-powered, two-faced median poles spaced every **1 km** on standard highway stretches and **300 m** in Wildlife and Ghat curve zones. Using a five-step operating principle (**Observe → Detect → Understand → Warn → Communicate**), each median pole monitors both carriageways independently and routes hazards to the appropriate authority within about 1 second.

## Local Development

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

Production bundles are generated in `dist/`.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Verify the build configuration:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Deploy — no environment variables or API keys are required.
