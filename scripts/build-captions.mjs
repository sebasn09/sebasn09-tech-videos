/**
 * Combines three sources into the final captions of an episode:
 *   - data/script.txt        exact wording, one line per spoken segment (split at pauses)
 *   - data/whisper-raw.json  relative timing of the words inside each segment
 *   - the audio file         real pauses, used to anchor each segment. They are
 *                            saved in data/pauses.json, which replaces the audio
 *                            in a clone without the narrations
 *
 * When a word was transcribed in pieces, write them after it: "end-to-end" is
 * split at its hyphens, and "APIs<A/P/IS>" is shown as "APIs". Each "/" is a
 * pause of the voice inside the word, so the line spans one more segment.
 * "DevSecOps<DEVSEC+OPS>" joins pieces that were spoken without a pause.
 * A "|" at the end of a word forces a page break after it.
 * "Por_qué" keeps two words together when they were transcribed as one.
 *
 * The audio of each episode is fixed in scripts/episodes.mjs.
 *
 * Usage: node scripts/build-captions.mjs <episode-id>   e.g. ep02
 *        node scripts/build-captions.mjs --check [episode-id]
 * With --check nothing is written: it fails if captions.json would change.
 * Requires ffmpeg in the PATH, unless there is no narration.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findVoice } from "./audio.mjs";
import { EPISODES, selectEpisodes } from "./episodes.mjs";
import { root } from "./remotion.mjs";

const MAX_CHARS_PER_PAGE = 38;
/** Below it, Whisper did not really measure the last word of a line. */
const MIN_LAST_WORD_MS = 50;
/** Words that should not be left hanging at the end of a page. */
const NO_BREAK_AFTER = new Set(
  "a al antes cuando de del el en hacia la las los nueva para pequeño se sin sus un una y".split(
    " ",
  ),
);
const args = process.argv.slice(2);
const check = args.includes("--check");
const ids = args.filter((arg) => arg !== "--check");
if (ids.length > 1 || (ids.length === 0 && !check)) {
  throw new Error(
    "Usage: node scripts/build-captions.mjs [--check] <episode-id>",
  );
}
if (ids.length === 0) {
  // Checks every episode, each one in its own process.
  const script = fileURLToPath(import.meta.url);
  const failed = EPISODES.filter(
    ({ id }) =>
      spawnSync(process.execPath, [script, "--check", id], {
        stdio: "inherit",
      }).status !== 0,
  );
  process.exit(failed.length > 0 ? 1 : 0);
}

const [episode] = selectEpisodes(ids);
const dataDir = path.join(root, episode.dir, "data");
const lines = readFileSync(path.join(dataDir, "script.txt"), "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);
const whisper = JSON.parse(
  readFileSync(path.join(dataDir, "whisper-raw.json"), "utf8"),
);

/** Length and pauses of a recording, in seconds. */
const measurePauses = (file) => {
  const { stderr, status, error } = spawnSync(
    "ffmpeg",
    // prettier-ignore
    ["-hide_banner", "-nostdin", "-i", path.join(root, file), "-af", "silencedetect=noise=-35dB:d=0.25", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  if (error || status !== 0) {
    throw new Error(`ffmpeg failed:\n${error ?? stderr}`);
  }
  const [, h, m, s] = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return {
    seconds: Number(h) * 3600 + Number(m) * 60 + Number(s),
    pauses: [
      ...stderr.matchAll(
        /silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g,
      ),
    ].map(([, start, end]) => [Number(start), Number(end)]),
  };
};

const pausesFile = path.join(dataDir, "pauses.json");
const voice = findVoice([episode.captionsAudio, episode.audio]);
if (!voice && !existsSync(pausesFile)) {
  throw new Error(`${episode.id} has neither a narration nor pauses.json.`);
}
const saved = existsSync(pausesFile)
  ? JSON.parse(readFileSync(pausesFile, "utf8"))
  : null;
const measured = voice ? measurePauses(voice) : saved;
const silences = measured.pauses.map(([start, end]) => [
  start * 1000,
  end * 1000,
]);

const segments = [];
let cursor = whisper[0].startMs;
for (const [start, end] of silences) {
  if (start > cursor) {
    segments.push([cursor, start]);
  }
  cursor = end;
}
// A few milliseconds after the last silence are only rounding, not speech.
if (whisper.at(-1).endMs > cursor + 50) {
  segments.push([cursor, whisper.at(-1).endMs]);
}
const PIECES = /^(.*)<(.+)>$/;
const innerPauses = (line) =>
  line
    .split(/\s+/)
    .reduce((n, w) => n + (w.match(PIECES)?.[2].split("/").length ?? 1) - 1, 0);
const expected = lines.reduce((n, line) => n + 1 + innerPauses(line), 0);
if (segments.length !== expected) {
  throw new Error(
    `The audio has ${segments.length} spoken segments but script.txt describes ${expected}.`,
  );
}

const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");

const corrections = [];
let index = 0;
let segmentIndex = 0;
const captions = lines.flatMap((source) => {
  // Transcribed pieces of the line, grouped by the segment they belong to.
  const groups = [[]];
  const words = source.split(/\s+/).map((token) => {
    const forced = token.endsWith("|");
    const raw = forced ? token.slice(0, -1) : token;
    const [, text, spoken] = raw.match(PIECES) ?? [null, raw, null];
    const parts = spoken
      ? spoken.split("/").flatMap((group, g) =>
          group.split("+").map((part, i) => ({
            part,
            afterPause: g > 0 && i === 0,
          })),
        )
      : text.split("-").map((part) => ({ part, afterPause: false }));
    const pieces = parts.map(({ part, afterPause }) => {
      const heard = whisper[index++];
      if (!heard || normalize(heard.text) !== normalize(part)) {
        corrections.push(`Corrected "${heard?.text.trim()}" -> "${part}"`);
      }
      if (afterPause) {
        groups.push([]);
      }
      const piece = { startMs: heard.startMs, endMs: heard.endMs };
      groups.at(-1).push(piece);
      return piece;
    });
    return { text: text.replaceAll("_", " "), pieces, forced };
  });

  // Fits the pieces of each group into the real limits of its segment.
  for (const group of groups) {
    const [segStart, segEnd] = segments[segmentIndex++];
    const from = group[0].startMs;
    const scale = (segEnd - segStart) / (group.at(-1).endMs - from);
    for (const piece of group) {
      piece.startMs = Math.round(segStart + (piece.startMs - from) * scale);
      piece.endMs = Math.round(segStart + (piece.endMs - from) * scale);
    }
  }

  // A last word with (almost) no duration shares the time of the previous one.
  const [previous, final] = words.slice(-2);
  const lastEnd = words.at(-1).pieces.at(-1).endMs;
  if (final && lastEnd - final.pieces[0].startMs < MIN_LAST_WORD_MS) {
    const from = previous.pieces.at(-1).startMs;
    const { length } = previous.text;
    const share = length / (length + final.text.length);
    const cut = Math.round(from + (lastEnd - from) * share);
    previous.pieces.at(-1).endMs = cut;
    final.pieces[0].startMs = cut;
  }

  const line = words.map((word) => word.text).join(" ");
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
      word.forced ||
      (page < pages &&
        !NO_BREAK_AFTER.has(word.text.toLowerCase()) &&
        length + next / 2 >= target * page);
    if (breakAfter) {
      page++;
    }
    const { startMs } = word.pieces[0];
    // A very short word can be transcribed without duration.
    const end = word.pieces.at(-1).endMs;
    const endMs = end > startMs || last ? end : words[i + 1].pieces[0].startMs;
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

const output = path.join(dataDir, "captions.json");
const json = JSON.stringify(captions, null, 2) + "\n";
if (check) {
  const same =
    readFileSync(output, "utf8").replaceAll("\r\n", "\n") === json &&
    JSON.stringify(saved) === JSON.stringify(measured);
  console.log(
    `${episode.id}: ${same ? "identical" : "DIFFERENT"} (${captions.length} words, ${voice ?? "saved pauses, without narration"})`,
  );
  process.exit(same ? 0 : 1);
}

writeFileSync(output, json);
if (voice) {
  // One pause per line, as Prettier leaves it.
  const rows = measured.pauses.map(([start, end]) => `    [${start}, ${end}]`);
  writeFileSync(
    pausesFile,
    `{\n  "seconds": ${measured.seconds},\n  "pauses": [\n${rows.join(",\n")}\n  ]\n}\n`,
  );
}
corrections.forEach((correction) => console.warn(correction));
let text = "";
for (const c of captions) {
  text += c.text;
  if (c.pageBreakAfter) {
    console.log(`${(c.endMs / 1000).toFixed(2).padStart(6)}s ${text}`);
    text = "";
  }
}
