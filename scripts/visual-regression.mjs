/**
 * Checks that the episodes still look the same as in a Git reference. It
 * renders the frames listed in scripts/episodes.mjs from the reference and from
 * the working tree, on this machine, and compares the images byte by byte.
 *
 * Usage: node scripts/visual-regression.mjs [options] [episode-id ...]
 *   --ref <tag|commit>  what to compare against (default: v0.5.0)
 *   --fresh             renders the reference again
 *
 * An episode that does not exist in the reference is skipped, and says so.
 * Nothing is downloaded and no image is committed: everything goes to
 * .regression/, which is ignored by Git. See docs/visual-regression.md.
 */
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { audioKind } from "./audio.mjs";
import { selectEpisodes } from "./episodes.mjs";
import { remotion, requireBrowser, root, run, stop } from "./remotion.mjs";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ref: { type: "string", default: "v0.5.0" },
    fresh: { type: "boolean", default: false },
  },
});
// A new episode has no frames until it is finished.
const listed = selectEpisodes(positionals).filter((e) => e.regressionFrames);
if (listed.length === 0) {
  stop(`${positionals.join(", ")}: without regressionFrames in episodes.mjs.`);
}

// Until its tag is the reference, a finished episode has nothing to compare to.
const commit = run("git", ["rev-parse", `${options.ref}^{commit}`]).trim();
const rootInReference = run("git", ["show", `${commit}:src/Root.tsx`]);
const episodes = listed.filter(({ id, composition }) => {
  const exists = rootInReference.includes(`id="${composition}"`);
  if (!exists) {
    console.log(`${id}: SKIPPED, it does not exist in ${options.ref}`);
  }
  return exists;
});
if (episodes.length === 0) {
  stop(`Nothing to compare with ${options.ref}. Use --ref.`);
}

const workDir = path.join(root, ".regression");

// The temporary sources and bundles are removed even when something fails.
process.on("exit", () => {
  for (const name of ["source", "bundle-reference", "bundle-current"]) {
    rmSync(path.join(workDir, name), { recursive: true, force: true });
  }
});

requireBrowser();
const missing = episodes.filter(({ audio }) => audioKind(audio) === "missing");
if (missing.length > 0) {
  stop(
    `Without audio: ${missing.map(({ id }) => id).join(", ")}. Run \`npm run audio:setup\` first.`,
  );
}

/** Bundles the sources of `source` and renders the frames into `target`. */
const render = (source, target, name) => {
  const bundle = path.join(workDir, `bundle-${name}`);
  remotion(["bundle", "--out-dir", bundle], { cwd: source });
  const compositions = remotion(["compositions", bundle]);
  for (const { id, composition, regressionFrames } of episodes) {
    const output = path.join(target, id);
    rmSync(output, { recursive: true, force: true });
    const line = compositions
      .split(/\r?\n/)
      .find((text) => text.startsWith(`${composition} `));
    if (!line) {
      stop(`${name}: the composition ${composition} does not exist.`);
    }
    // prettier-ignore
    remotion([
      "render", bundle, composition, output, "--sequence",
      `--frames=${regressionFrames.join(",")}`, "--image-format=png",
    ]);
    const rendered = readdirSync(output).filter((f) => f.endsWith(".png"));
    if (rendered.length !== regressionFrames.length) {
      stop(
        `${name}: ${id} has ${rendered.length} images, expected ${regressionFrames.length}.`,
      );
    }
    // Written last: a render that was interrupted is not reused.
    writeFileSync(
      path.join(output, "info.json"),
      JSON.stringify({
        // Frame rate, size and duration.
        composition: line.trim().split(/\s+/).slice(1, 4).join(" "),
        frames: regressionFrames,
        environment,
      }),
    );
  }
};

const environment = [
  `${process.platform}-${process.arch}`,
  createHash("sha256")
    .update(
      readFileSync(path.join(root, "package-lock.json"), "utf8").replaceAll(
        "\r\n",
        "\n",
      ),
    )
    .digest("hex")
    .slice(0, 12),
].join(" ");

const readInfo = (dir) => {
  const file = path.join(dir, "info.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
};

const reference = path.join(workDir, `reference-${commit.slice(0, 12)}`);
const current = path.join(workDir, "current");
mkdirSync(workDir, { recursive: true });

const ready = episodes.every(
  ({ id, regressionFrames }) =>
    readInfo(path.join(reference, id))?.frames.join() ===
    regressionFrames.join(),
);
if (options.fresh || !ready) {
  console.log(`Rendering the reference ${options.ref} (${commit.slice(0, 7)})`);
  // A temporary clone inside the project, so it finds the same node_modules.
  const source = path.join(workDir, "source");
  rmSync(source, { recursive: true, force: true });
  run("git", ["clone", "--quiet", "--no-checkout", root, source]);
  run("git", ["checkout", "--quiet", commit], { cwd: source });
  // The narrations are not in Git. The frames do not depend on them.
  for (const { audio } of episodes) {
    copyFileSync(path.join(root, audio), path.join(source, audio));
  }
  render(source, reference, "reference");
} else {
  console.log(`Reusing the reference ${options.ref} (${commit.slice(0, 7)})`);
}

console.log("Rendering the working tree");
render(root, current, "current");

let failed = false;
for (const { id, regressionFrames } of episodes) {
  const before = path.join(reference, id);
  const after = path.join(current, id);
  const infoBefore = readInfo(before);
  const infoAfter = readInfo(after);
  // Both lists have the same order as the frames.
  const images = readdirSync(before)
    .filter((f) => f.endsWith(".png"))
    .sort();
  const different = regressionFrames.filter((_, i) => {
    const file = path.join(after, images[i]);
    return (
      !existsSync(file) ||
      !readFileSync(path.join(before, images[i])).equals(readFileSync(file))
    );
  });
  const sameSettings = infoBefore.composition === infoAfter.composition;
  failed ||= different.length > 0 || !sameSettings;
  console.log(
    `${id}: ${regressionFrames.length - different.length}/${regressionFrames.length} identical frames`,
  );
  if (different.length > 0) {
    console.log(`  Different frames: ${different.join(", ")}`);
  }
  if (!sameSettings) {
    console.log(
      `  The composition changed: ${infoBefore.composition} -> ${infoAfter.composition}`,
    );
  }
  if (infoBefore.environment !== infoAfter.environment) {
    console.log(
      `  Note: the reference was rendered with other dependencies (${infoBefore.environment}).`,
    );
  }
}
if (failed) {
  console.log(
    `\nCompare the images in:\n  ${path.relative(root, reference)}\n  ${path.relative(root, current)}`,
  );
}
process.exit(failed ? 1 : 0);
