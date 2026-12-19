# How the film and the work instruction are made

| Source | What it controls |
|---|---|
| [scene.js](scene.js) | Three.js geometry, materials, lighting, camera, labels and readouts |
| [anim.js](anim.js) | Motion and timing within each scene, plus the inspection pictures |
| [narration.json](narration.json) | Pairs of spoken lines and caption text |
| [cues.json](cues.json) | Line timing, chapter lengths and frame counts shared by the renderer and the SOP |
| [sop.js](../sop.js) | Steps, checks, example limits, document and build record |

## See the model

Run `npm install` and `npm run dev` in the repository root. Open [the renderer](http://localhost:5173/pipeline/render.html?rs=0.75) in a WebGL 2 browser. It starts with a section through the finished head. In the browser console, try `window.still('exploded')` for the kit or `window.frame('s4', 12)` for the centering operation 12 seconds into step 4. The model is built entirely in JavaScript.

## Rebuild the media

The SOP ships with the finished clips and stills. These steps are optional. Run commands from the repository root.

1. Install Python 3, FFmpeg with libx264, and FFprobe. In a Python virtual environment run `python3 -m pip install numpy soundfile kokoro-onnx`. Download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the [Kokoro ONNX releases](https://github.com/thewh1teagle/kokoro-onnx/releases) into `pipeline/models/`.
2. Run `python3 pipeline/tts.py af_heart 1.05`. This generates the WAV files in `pipeline/audio/` and replaces `pipeline/cues.json`. Keep the timings and rendered media together when updating the narration.
3. Run `npx playwright install chromium` or set `CHROMIUM_PATH` to an installed Chromium executable. Start `npm run dev -- --port 5173 --strictPort` and leave it running.
4. In a second terminal, run `node pipeline/stills.js` for the stills and `node pipeline/render.js` for all 14 scenes. To render only specific scenes, use a comma-separated list such as `node pipeline/render.js s3,s4`. Playwright captures 30 frames per second of film at 1920 × 1080. A full render can take hours.
5. Run `bash pipeline/assemble.sh` once all scenes are ready. FFmpeg adds the voice, joins the film without re-encoding the video and generates the posters. The script also writes the WebVTT captions.

Review the files under `pipeline/out/pub/`. Copy the updated `clips/`, `stills/` and `training.vtt` into `public/` to use them in the SOP. Keep the full film out of Git. The player uses `FILM_URL` in [sop.js](../sop.js) for the hosted copy.

## Revision B (Dec 9, 2026)

A review of Revision A against ordinary manufacturing engineering practice. The review led to these changes.

- Centering moved ahead of the nozzle and is measured from the nozzle register with a gauge, so the check uses the datum the nozzle locates on.
- SMA torque became a yes or no check. A break-over wrench gives no reading, so it should not be recorded as a number.
- The cable check became capacitance at the free end, which proves the whole cable path in one reading.
- The leak test waits 30 seconds for the tubing to settle before the timed 60 seconds.
- Torque limits are written as nominal and tolerance, and every screw is recorded.
- The page gained safety by step, a parts list with item numbers, calibration due dates that block the build, a control plan, action priority on the process FMEA, control charts with control limits and Cpk, a nonconformance record that only the lead can release, an audit trail and a data download.
- The film gained section hatching, a center line, dimension lines, item numbers in the exploded view and per-screw torque readouts.

## Revision C (Dec 9, 2026)

The film looked like a draft, and the limits had no reasons.

- The film and clips are drawn at 1920 × 1080 on a light studio backdrop with soft shadows, ambient occlusion and edge smoothing. Parts have chamfered edges, knurling, a hole-grid bench plate, guide rails and a pump rotor that turns with flow. `render.html?rs=1.5` sets the size. `ao`, `sh` and `aos` tune quality against render time.
- Readout cards explain the engineering behind each value, including capacitance split into element and cable, clamp load per screw, Reynolds number at the orifice, echo time per 0.05 mm. Step 4 shows the centering limit as a feature control frame, position Ø0.10 to datum A.
- The page gives the reason behind every measured limit ("Why this limit" on each check, and section 9 of the Document), a centering tolerance stack-up, and the gauge study and capability targets.
- Centering is accepted on range and on the distance off axis worked out from all four readings, because four points can under-read the true sweep by up to 29%.
- A check whose process capability is below 1.33 is flagged on its chart.
- The demo build uses the readings the film shows.
