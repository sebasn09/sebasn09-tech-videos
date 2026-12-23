/**
 * Transcribes the narration of an episode with Whisper on the local GPU, into
 * its data/whisper-raw.json. Whisper has its own package, tools/transcription,
 * so that the main install stays small. It is only needed for new episodes.
 *
 * Usage: node scripts/transcribe.mjs [--force] <episode-id>
 * It listens to the original recording, not to the levelled copy.
 * The first time it downloads the model (about 560 MB).
 */
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { findVoice } from "./audio.mjs";
import { selectEpisodes } from "./episodes.mjs";
import { remotion, root, stop } from "./remotion.mjs";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { force: { type: "boolean", default: false } },
});
if (positionals.length !== 1) {
  stop("Usage: npm run transcribe -- [--force] <episode-id>");
}
const [{ id, dir, audio, captionsAudio }] = selectEpisodes(positionals);
const output = path.join(root, dir, "data", "whisper-raw.json");
if (existsSync(output) && !options.force) {
  stop(`${output} already exists. Use --force to replace it.`);
}

const original = captionsAudio.replace("-leveled.mp3", ".mp3");
const voice = findVoice([original, audio]);
if (!voice) {
  stop(`${id} has no narration. Add it as ${original}.`);
}

// Remotion looks for Whisper from the folder where it runs.
const tool = path.join(root, "tools", "transcription");
try {
  createRequire(path.join(tool, "package.json")).resolve(
    "@remotion/whisper-webgpu/package.json",
  );
} catch {
  stop(
    "Whisper is not installed. Run `npm ci --prefix tools/transcription` first.",
  );
}
const hook = pathToFileURL(path.join(tool, "resolve-onnx.mjs")).href;
// prettier-ignore
remotion([
  "whisper", "transcribe", path.join(root, voice),
  "--language", "es", "--model", "small", "--output", output,
], { cwd: tool, stdio: "inherit", nodeArgs: ["--import", hook] });
