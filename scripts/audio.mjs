/**
 * Tells which narration each audio file holds. The recordings of the series are
 * private, so a public clone has silence or the voice of whoever cloned it.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { root } from "./remotion.mjs";

/** Written in the metadata of the files made by scripts/audio-setup.mjs. */
export const SILENCE_TITLE = "Silent placeholder of sebasn09-tech-videos";

const ORIGINALS = JSON.parse(
  readFileSync(path.join(root, "scripts", "original-audio.json"), "utf8"),
);

/**
 * `file` is relative to the project. Returns:
 *   - "original"  the recording of the published video, by its hash
 *   - "silence"   a placeholder made by audio-setup
 *   - "custom"    any other file
 *   - "missing"
 */
export const audioKind = (file) => {
  const absolute = path.join(root, file);
  if (!existsSync(absolute)) {
    return "missing";
  }
  const data = readFileSync(absolute);
  if (createHash("sha256").update(data).digest("hex") === ORIGINALS[file]) {
    return "original";
  }
  return data.subarray(0, 1024).includes(SILENCE_TITLE) ? "silence" : "custom";
};

const hasVoice = (file) => ["original", "custom"].includes(audioKind(file));

/** First of the files with a voice, or null in a clone without narrations. */
export const findVoice = (files) => files.find(hasVoice) ?? null;
