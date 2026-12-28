import { COLORS } from "../../brand/theme";
import type { CodeToken } from "../../components/CodeCard";
import { FLAG } from "./flag";

/** The condition that the flag controls, one color for each line. */
export const flagCode = (
  colors: readonly [string, string, string, string],
): readonly (readonly CodeToken[])[] =>
  [
    `if (flag("${FLAG}", user)) {`,
    "  return <PagoNuevo />;",
    "}",
    "return <PagoActual />;",
  ].map((text, i) => [{ text, color: colors[i] ?? COLORS.stable }]);
export const CODE_SIZE = 44;
