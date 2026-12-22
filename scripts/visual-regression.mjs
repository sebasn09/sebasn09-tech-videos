/**
 * Checks that the episodes still look the same as in a Git reference. It
 * renders the frames listed in scripts/episodes.mjs from the reference and from
 * the working tree, on this machine, and compares the images byte by byte.
 *
 * Usage: node scripts/visual-regression.mjs [options] [episode-id ...]
 *   --ref <tag|commit>  what to compare against (default: v0.5.0)
 *   --fresh             renders the reference again
 *
 * Nothing is downloaded and no image is committed: everything goes to
 * .regression/, which is ignored by Git. See docs/visual-regression.md.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { selectEpisodes } from "./episodes.mjs";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ref: { type: "string", default: "v0.5.0" },
    fresh: { type: "boolean", default: false },
  },
});
const episodes = selectEpisodes(positionals);

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const workDir = path.join(root, ".regression");

// The temporary sources and bundles are removed even when something fails.
process.on("exit", () => {
  for (const name of ["source", "bundle-reference", "bundle-current"]) {
    rmSync(path.join(workDir, name), { recursive: true, force: true });
  }
});

const stop = (message) => {
  console.error(message);
  process.exit(2);
};

/** Runs a command and returns its output, or stops with its error. */
const run = (command, args, cwd = root) => {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    stop(
      `Failed: ${path.basename(command)} ${args.join(" ")}\n${result.error ?? ""}${result.stdout ?? ""}${result.stderr ?? ""}`,
    );
  }
  return result.stdout;
};

// The local Remotion and its browser. Never npx, which could download them.
let cli;
try {
  const manifest = createRequire(import.meta.url).resolve(
    "@remotion/cli/package.json",
  );
  cli = path.join(path.dirname(manifest), "remotion-cli.js");
} catch {
  stop("Remotion is not installed. Run `npm ci` first.");
}
const modules = path.dirname(path.dirname(path.dirname(cli)));
if (!existsSync(path.join(modules, ".remotion", "chrome-headless-shell"))) {
  stop(
    "The browser of Remotion is missing. Run `npx remotion browser ensure` first: it downloads it.",
  );
}
const remotion = (args, cwd) => run(process.execPath, [cli, ...args], cwd);

/** Bundles the sources of `source` and renders the frames into `target`. */
const render = (source, target, name) => {
  const bundle = path.join(workDir, `bundle-${name}`);
  remotion(["bundle", "--out-dir", bundle], source);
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

const commit = run("git", ["rev-parse", `${options.ref}^{commit}`]).trim();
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
  run("git", ["checkout", "--quiet", commit], source);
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
