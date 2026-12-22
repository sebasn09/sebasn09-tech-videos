import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { FONTS } from "./theme";

const files = [
  { family: FONTS.sans, weight: "500", file: "inter-500" },
  { family: FONTS.sans, weight: "700", file: "inter-700" },
  { family: FONTS.sans, weight: "800", file: "inter-800" },
  { family: FONTS.mono, weight: "500", file: "jetbrains-mono-500" },
  { family: FONTS.mono, weight: "700", file: "jetbrains-mono-700" },
];

// loadFont() blocks the render until each font is ready.
export const fontsLoaded = Promise.all(
  files.map(({ family, weight, file }) =>
    loadFont({ family, weight, url: staticFile(`fonts/${file}.woff2`) }),
  ),
);
