/** What the scripts share to run the local Remotion. */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export const stop = (message) => {
  console.error(message);
  process.exit(2);
};

/** Runs a command and returns its output, or stops with its error. */
export const run = (command, args, { cwd = root, stdio = "pipe" } = {}) => {
  const result = spawnSync(command, args, {
    cwd,
    stdio,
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

// The local Remotion. Never npx, which could download it.
let cli;
try {
  const manifest = createRequire(import.meta.url).resolve(
    "@remotion/cli/package.json",
  );
  cli = path.join(path.dirname(manifest), "remotion-cli.js");
} catch {
  stop("Remotion is not installed. Run `npm ci` first.");
}

export const remotion = (args, { nodeArgs = [], ...options } = {}) =>
  run(process.execPath, [...nodeArgs, cli, ...args], options);

/** Stops if the browser is missing, because Remotion would download it. */
export const requireBrowser = () => {
  const modules = path.dirname(path.dirname(path.dirname(cli)));
  if (!existsSync(path.join(modules, ".remotion", "chrome-headless-shell"))) {
    stop(
      "The browser of Remotion is missing. Run `npx remotion browser ensure` first: it downloads it.",
    );
  }
};
