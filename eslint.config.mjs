import { config } from "@remotion/eslint-config-flat";

export default [
  ...config,
  {
    // Node.js scripts. Only the globals they use.
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { console: "readonly", process: "readonly" } },
  },
];
