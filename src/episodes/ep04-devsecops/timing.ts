import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const STARTS = {
  hook: 0,
  devSecOps: 5.6,
  sast: 11.6,
  sca: 21.1,
  container: 29.85,
  secrets: 36.45,
  gate: 45.5,
  closing: 52.15,
} as const;

export const sceneTiming = createSceneTiming(STARTS);

/** Second in which the header logo becomes the closing logo. */
export const LOGO_GROWS_AT = 56.1;
