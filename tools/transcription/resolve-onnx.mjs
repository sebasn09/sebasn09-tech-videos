/**
 * Loaded by scripts/transcribe.mjs before Remotion. Its CLI looks for
 * onnxruntime-node next to itself instead of next to the Whisper package, so it
 * would not find it here. This only redirects that module.
 */
import { registerHooks } from "node:module";

registerHooks({
  resolve: (specifier, context, nextResolve) =>
    nextResolve(
      specifier,
      specifier === "onnxruntime-node"
        ? { ...context, parentURL: import.meta.url }
        : context,
    ),
});
