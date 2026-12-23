/**
 * Renders the MP4 of one or more episodes with the settings of the published
 * videos. Without --demo every episode needs its narration; with --demo they
 * are rendered with silence, into a file that says so. The episodes share one bundle and render one by one:
 * renders in parallel compete for the cache and time out.
 *
 * Usage: node scripts/render.mjs [--demo] [--force] <episode-id ...>   e.g. ep01 ep02
 *        node scripts/render.mjs --all
 * The files go to out/<name>.mp4 or out/<name>-demo.mp4. An existing file is only replaced with
 * --force.
 */
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { audioKind } from "./audio.mjs";
import { selectEpisodes } from "./episodes.mjs";
import { remotion, requireBrowser, root, stop } from "./remotion.mjs";

const SETTINGS = [
  "--codec=h264",
  "--audio-codec=aac",
  "--pixel-format=yuv420p",
  "--color-space=bt709",
  "--crf=16",
  "--image-format=png",
];

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    all: { type: "boolean", default: false },
    demo: { type: "boolean", default: false },
    force: { type: "boolean", default: false },
  },
});
if (options.all === positionals.length > 0) {
  stop("Usage: npm run render -- [--demo] [--force] <episode-id ...> | --all");
}

const jobs = selectEpisodes(positionals).map((episode) => ({
  ...episode,
  kind: audioKind(episode.audio),
  file: path.join("out", `${episode.output}${options.demo ? "-demo" : ""}.mp4`),
}));
const list = (some) => some.map(({ id }) => id).join(", ");
const missing = jobs.filter(({ kind }) => kind === "missing");
if (missing.length > 0) {
  stop(`Without audio: ${list(missing)}. Run \`npm run audio:setup\` first.`);
}
const silent = jobs.filter(({ kind }) => kind === "silence");
if (!options.demo && silent.length > 0) {
  stop(
    `Without narration: ${list(silent)}. Add it (see docs/audio.md), or use --demo to render with silence.`,
  );
}
if (options.demo && silent.length < jobs.length) {
  stop(
    `With narration: ${list(jobs.filter((job) => !silent.includes(job)))}. Render them without --demo.`,
  );
}
const existing = jobs.filter(({ file }) => existsSync(path.join(root, file)));
if (existing.length > 0 && !options.force) {
  stop(
    `Already rendered: ${existing.map(({ file }) => file).join(", ")}. Use --force to replace.`,
  );
}
requireBrowser();

const bundle = path.join(root, "build", "render");
process.on("exit", () => rmSync(bundle, { recursive: true, force: true }));
remotion(["bundle", "--out-dir", bundle]);
for (const { id, composition, file, kind } of jobs) {
  console.log(
    `\n${id}: ${options.demo ? "DEMO, with silence" : `production, with the ${kind} narration`}`,
  );
  remotion(["render", bundle, composition, file, ...SETTINGS], {
    stdio: "inherit",
  });
}
