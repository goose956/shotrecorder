# Shot Recorder — Build Prompt

## About

An Electron desktop tool that turns a video script into an automated screen-recording
run. It plans a varied shot list (folders, the app being demoed, relevant websites),
then automates the desktop to capture each shot as its own clip via OBS — so tutorial
footage for the YouTube channel doesn't end up as one static screen for 8 minutes.

Editing (trimming, voiceover, cuts) is still done by hand afterwards — this tool only
produces the raw per-shot clips.

Sits alongside the other Electron tools in `projects/` and gets launched the same way
(bat file), not integrated into any of them.

---

## How It Works

1. **Planning (human-in-the-loop):** enter the topic/tool being demoed, the narrative
   beats (hook, problem, build, payoff, CTA), and optionally a few reference URLs/folders.
   Claude generates a shot list. Review, edit, reorder, delete, or add shots before
   anything records — nothing executes until approved.
2. **Execution (automated, no input needed):** steps through the approved shot list,
   controlling the real desktop (open app/URL/folder, switch window, wait), triggering
   OBS to record each shot as its own clip.
3. **Output:** one `.mp4` per shot plus a manifest, ready to drop into an editor.

---

## Build Instructions (paste to Claude Code)

```
Build an Electron desktop app called "Shot Recorder" — a tool that takes a video script,
turns it into an automated screen-recording run, and outputs one video clip per shot so
they're easy to drop into a video editor later.

STACK
- Electron (Node main process handles all automation — do not run automation in the
  sandboxed renderer)
- nut-js (or robotjs, pick whichever installs cleanly on Windows) for OS-level mouse/
  keyboard control and window switching
- obs-websocket-js to control OBS Studio's recording (assume OBS is already installed
  and running locally with its WebSocket server enabled — do not try to bundle or launch
  OBS, just connect to it)
- @anthropic-ai/sdk for calling Claude to generate the shot list

CORE WORKFLOW — two stages, kept clearly separate

Stage 1: Planning (human-in-the-loop, no automation happens here)
- A form where I enter: the topic/tool being demoed, the narrative beats (hook, problem,
  build, payoff, CTA), and optionally 2-3 reference URLs or folder paths I already know
  I want to show.
- On submit, call Claude with this context and ask it to return a shot list as structured
  JSON (schema below) — suggesting varied visuals (switch between folders, the app, and
  relevant websites) rather than one long static screen.
- Display the returned shot list in an editable table: reorder, edit, delete, or add rows
  before anything records. Nothing executes until I explicitly approve the list.

Stage 2: Execution (fully automated, no input needed once started)
- Steps through the approved shot list in order. For each shot:
  1. Show a 3-second on-screen countdown banner (so mouse movement isn't jarring)
  2. Tell OBS (via obs-websocket) to start recording
  3. Perform the shot's action (see types below)
  4. Wait for the shot's duration
  5. Tell OBS to stop recording
  6. Save the resulting clip as `<order>-<slug>.mp4` in the configured output folder
- A visible "Abort" button / global hotkey that immediately stops automation and OBS
  recording if something goes wrong — this is controlling my real mouse and keyboard,
  so it needs a reliable kill switch.
- After each shot, briefly show what just ran and what's next (simple status log is fine).

SHOT DATA MODEL (JSON)
{
  "id": string,
  "order": number,
  "type": "open_app" | "open_url" | "open_folder" | "switch_window" | "wait",
  "target": string,        // app name/path, URL, folder path, or window title
  "durationSeconds": number,
  "note": string           // what this shot is meant to show — for my reference when editing later
}

CONFIG PANEL
- OBS WebSocket host/port/password
- Anthropic API key
- Output folder for recorded clips
- Show connection status to OBS clearly (don't let a run start silently if OBS isn't reachable)

OUTPUT
- One .mp4 per shot in the output folder, named `01-<slug>.mp4`, `02-<slug>.mp4`, etc.
- A `manifest.json` in the same folder listing each shot's metadata alongside its filename,
  so I can match footage back to the script when editing.

SCOPE FOR THIS BUILD
- Only implement the four shot types listed above (open_app, open_url, open_folder,
  switch_window, wait) — no vision-based "find and click this element" step yet, that's
  a deliberate phase 2. Keep the shot execution module isolated enough that adding a new
  shot type later doesn't require restructuring.
- Standard Electron project structure (package.json, main process, preload, renderer) —
  this will run alongside 4-5 other Electron apps I already launch via a batch file, so
  keep it a self-contained standalone app, not something that hooks into another project.
```

---

## Deferred / Phase 2

- Vision-based fallback shot type: Claude looks at a screenshot and returns click
  coordinates for UI elements that don't have a fixed position (needed for anything
  beyond open/switch/wait).
- Reusable "style guide" fed into the planning step so shot suggestions stay consistent
  with the channel's pacing across videos.

---

*Created: 2026-07-01*
