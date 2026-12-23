/**
 * Makes a levelled copy of a narration, next to it: 3 dB louder, with a
 * limiter so that it does not clip. The original is never modified, and an
 * existing copy is never replaced, unless it is a silent placeholder.
 *
 * Usage: node scripts/level-audio.mjs <file.mp3>
 *   public/ep06-topic.mp3 -> public/ep06-topic-leveled.mp3
 * Requires ffmpeg in the PATH.
 */
import path from "node:path";
import { audioKind } from "./audio.mjs";
import { root, run, stop } from "./remotion.mjs";

const FILTER = "volume=3dB,alimiter=limit=0.84:attack=5:release=80:level=false";
/** EP02 was levelled before the filter was settled. */
const EP02_FILTER =
  "aresample=176400,volume=3.75dB,alimiter=limit=0.88:level=false:attack=3:release=60,aresample=44100";

const [input, ...extra] = process.argv.slice(2);
if (!input?.endsWith(".mp3") || extra.length > 0) {
  stop("Usage: npm run audio:level -- <file.mp3>");
}
if (input.endsWith("-leveled.mp3")) {
  stop(`${input} is already a levelled copy.`);
}
const source = path.resolve(input);
const output = source.replace(/\.mp3$/, "-leveled.mp3");
const kind = (file) =>
  audioKind(path.relative(root, file).replaceAll("\\", "/"));
if (["missing", "silence"].includes(kind(source))) {
  stop(`${input} has no narration.`);
}
if (!["missing", "silence"].includes(kind(output))) {
  stop(`${output} already exists. Delete it yourself to make it again.`);
}
const filter =
  path.basename(source) === "ep02-testing-pyramid.mp3" ? EP02_FILTER : FILTER;
// prettier-ignore
run("ffmpeg", ["-y", "-v", "error", "-i", source, "-af", filter, "-b:a", "192k", output]);
console.log(output);
