/**
 * Renders the final MP4 of one or more episodes with the settings of the
 * published videos. The episodes share one bundle and render one by one:
 * renders in parallel compete for the cache and time out.
 *
 * Usage: node scripts/render.mjs [--force] <episode-id ...>   e.g. ep01 ep02
 *        node scripts/render.mjs --all
 * The files go to out/<name>.mp4. An existing file is only replaced with
 * --force.
 */
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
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
    force: { type: "boolean", default: false },
  },
});
if (options.all === positionals.length > 0) {
  stop("Usage: npm run render -- [--force] <episode-id ...> | --all");
}

const jobs = selectEpisodes(positionals).map(({ composition, output }) => ({
  composition,
  file: path.join("out", `${output}.mp4`),
}));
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
for (const { composition, file } of jobs) {
  remotion(["render", bundle, composition, file, ...SETTINGS], {
    stdio: "inherit",
  });
}
