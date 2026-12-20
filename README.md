# Visual Work Instruction

A four-minute, 56-second training film and an interactive work instruction for assembling the acoustic transducer and nozzle of a liquid-handling instrument. The transducer focuses a pulse of sound through water to throw a single droplet out of a well.

[**See the project**](https://bbelllabs.com/work/visual-work-instruction) · [Open the interactive SOP](https://bbelllabs.com/visual-work-instruction/sop.html) · [Watch the film](https://bbelllabs.com/visual-work-instruction/training.mp4)

![Section through the dispense head showing the water path from the transducer to the plate](public/stills/hero_cut.jpg)

The instrument is hypothetical. Nothing in this project is any employer's proprietary information. I based the example on public descriptions of acoustic liquid handlers. The part numbers, torque values, test limits and records are made up.

## Try a build

Choose **Load a demo build** to start with a complete set of passing readings. In step 1, change the transducer capacitance from 1.24 to 1.50 nF. The upper limit is 1.40 nF. The next step locks and the page asks you to record what went wrong. Enter a finding and a sample lead ID, record the nonconformance and repeat the check.

There are 10 steps and 22 checks. The last screen gives you a build record to sign and a CSV of the measurements. Open **Document** for the parts list, control plan, process FMEA, the reasons for the limits and the revision history.

![Exploded view with item numbers that match the parts list](public/stills/exploded.jpg)

## What is in this repository

- [index.html](index.html), [sop.js](sop.js) and [sop.css](sop.css) — the work instruction, checks, document and build record
- [public/clips](public/clips) — one narrated 1080p clip per step
- [public/stills](public/stills) — what to look for, what to reject, film posters and views of the assembly
- [public/training.vtt](public/training.vtt) — captions for the [full film](https://bbelllabs.com/visual-work-instruction/training.mp4). The film is 71.5 MB and stays on bbelllabs.com.
- [pipeline/scene.js](pipeline/scene.js) and [pipeline/anim.js](pipeline/anim.js) — the 3D model and scene timelines
- [pipeline/narration.json](pipeline/narration.json) and [pipeline/cues.json](pipeline/cues.json) — spoken lines, caption text and timing
- [pipeline](pipeline/README.md) — rendering and audio scripts, rebuild instructions and revision notes

## Run it locally

Use Node.js 22.12 or newer and a browser that plays H.264 video with AAC audio.

```sh
npm install
npm run dev
```

Open the local URL Vite prints. The ten clips, pictures, fonts and checks run locally. Only the full film needs an internet connection. The browser saves the current build in local storage. Use sample data.

`npm run build` creates a static site in `dist/`. Use `npm run preview` to serve it locally.

## How I made it

I directed an AI-assisted workflow around one Three.js model. I built the parts in code, then used the same model for the film, the looping clips and the inspection pictures. Kokoro generated the voice. The timing of each spoken line drives the animation. Playwright captured the frames in Chromium and FFmpeg joined them with the audio.

In step 4 the gauge sits on the same register that locates the nozzle. That is why the builder centers the transducer before fitting the nozzle. The film shows where to measure, and the SOP uses all four readings to work out how far the transducer is off axis.

![Step 4 with the centering gauge seated on the nozzle register](public/stills/s4_gauge.jpg)

## Checked

After building, run `npm test` with Playwright Chromium installed (`npx playwright install chromium`). You can also set `CHROMIUM_PATH` to an installed Chrome or Chromium executable with H.264 support. The test runs the build at desktop and phone widths, plays every step, forces a failed check, records a retest, signs the record and checks the CSV.

The head has never been built or tested. The model is for teaching. The checks and sign-off demonstrate a workflow and have no production approval.
