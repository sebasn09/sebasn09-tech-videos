/**
 * Combines three sources into the final captions of an episode:
 *   - data/script.txt        exact wording, one line per spoken segment (split at pauses)
 *   - data/whisper-raw.json  relative timing of the words inside each segment
 *   - the audio file         real pauses, used to anchor each segment
 *
 * Usage: node scripts/build-captions.mjs <episode-dir> <audio-file>
 * Requires ffmpeg in the PATH.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const MAX_CHARS_PER_PAGE = 38;
/** Words that should not be left hanging at the end of a page. */
const NO_BREAK_AFTER = new Set(
  "a al antes cuando de del el en hacia la las los nueva para pequeño se sin sus un una y".split(
    " ",
  ),
);
const [episodeDir, audioFile] = process.argv.slice(2);
if (!episodeDir || !audioFile) {
  throw new Error(
    "Usage: node scripts/build-captions.mjs <episode-dir> <audio-file>",
  );
}

const dataDir = path.join(episodeDir, "data");
const lines = readFileSync(path.join(dataDir, "script.txt"), "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);
const whisper = JSON.parse(
  readFileSync(path.join(dataDir, "whisper-raw.json"), "utf8"),
);

const { stderr, status } = spawnSync(
  "ffmpeg",
  // prettier-ignore
  ["-hide_banner", "-nostdin", "-i", audioFile, "-af", "silencedetect=noise=-35dB:d=0.25", "-f", "null", "-"],
  { encoding: "utf8" },
);
if (status !== 0) {
  throw new Error(`ffmpeg failed:\n${stderr}`);
}

const silences = [
  ...stderr.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g),
].map((m) => [Number(m[1]) * 1000, Number(m[2]) * 1000]);

const segments = [];
let cursor = whisper[0].startMs;
for (const [start, end] of silences) {
  if (start > cursor) {
    segments.push([cursor, start]);
  }
  cursor = end;
}
if (whisper.at(-1).endMs > cursor) {
  segments.push([cursor, whisper.at(-1).endMs]);
}
if (segments.length !== lines.length) {
  throw new Error(
    `The audio has ${segments.length} spoken segments but script.txt has ${lines.length} lines.`,
  );
}

const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");

let index = 0;
const captions = lines.flatMap((line, lineIndex) => {
  const [segStart, segEnd] = segments[lineIndex];
  const words = line.split(/\s+/).map((text) => {
    // "Blue-Green" is one word in the script but two in the transcript.
    const parts = text.split("-").map((part) => {
      const heard = whisper[index++];
      if (!heard || normalize(heard.text) !== normalize(part)) {
        console.warn(`Corrected "${heard?.text.trim()}" -> "${part}"`);
      }
      return heard;
    });
    return { text, startMs: parts[0].startMs, endMs: parts.at(-1).endMs };
  });

  const from = words[0].startMs;
  const scale = (segEnd - segStart) / (words.at(-1).endMs - from);
  const remap = (ms) => Math.round(segStart + (ms - from) * scale);

  const pages = Math.ceil(line.length / MAX_CHARS_PER_PAGE);
  const target = line.length / pages;
  let length = 0;
  let page = 1;

  return words.map((word, i) => {
    length += word.text.length + 1;
    const last = i === words.length - 1;
    const next = last ? 0 : words[i + 1].text.length;
    const breakAfter =
      last ||
      (page < pages &&
        !NO_BREAK_AFTER.has(word.text.toLowerCase()) &&
        length + next / 2 >= target * page);
    if (breakAfter) {
      page++;
    }
    const startMs = remap(word.startMs);
    const endMs = remap(word.endMs);
    return {
      text: ` ${word.text}`,
      startMs,
      endMs,
      timestampMs: Math.round((startMs + endMs) / 2),
      confidence: null,
      ...(breakAfter ? { pageBreakAfter: true } : {}),
    };
  });
});
if (index !== whisper.length) {
  throw new Error(`Used ${index} of ${whisper.length} transcribed words.`);
}

writeFileSync(
  path.join(dataDir, "captions.json"),
  JSON.stringify(captions, null, 2) + "\n",
);
let text = "";
for (const c of captions) {
  text += c.text;
  if (c.pageBreakAfter) {
    console.log(`${(c.endMs / 1000).toFixed(2).padStart(6)}s ${text}`);
    text = "";
  }
}
