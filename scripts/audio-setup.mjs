/**
 * Makes a silent file for each episode without audio, so that a clone without
 * the private narrations can open Remotion Studio and render. It never touches
 * a file that exists, and Git ignores the ones it makes.
 *
 * Usage: node scripts/audio-setup.mjs
 * Uses the ffmpeg of Remotion, so it needs nothing else installed.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { audioKind, SILENCE_TITLE } from "./audio.mjs";
import { EPISODES } from "./episodes.mjs";
import { remotion, root } from "./remotion.mjs";

const MEANING = {
  original: "original narration",
  custom: "custom narration",
  silence: "silence",
};

for (const { id, dir, audio } of EPISODES) {
  let note = "";
  if (audioKind(audio) === "missing") {
    const pausesFile = path.join(root, dir, "data", "pauses.json");
    if (!existsSync(pausesFile)) {
      console.log(`${id}: no audio yet. Add its narration as ${audio}`);
      continue;
    }
    const { seconds } = JSON.parse(readFileSync(pausesFile, "utf8"));
    // -n: never replaces a file.
    // prettier-ignore
    remotion([
      "ffmpeg", "-n", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
      "-t", String(seconds), "-metadata", `title=${SILENCE_TITLE}`,
      "-c:a", "libmp3lame", "-b:a", "32k", path.join(root, audio),
    ]);
    note = " (created)";
  }
  console.log(`${id}: ${MEANING[audioKind(audio)]}${note}, ${audio}`);
}
