import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  invoice: 0,
  infrastructure: 4.55,
  billing: 14.3,
  growth: 19.95,
  drivers: 26.85,
  optimization: 38.25,
  balance: 46.95,
  closing: 56.6,
});

/**
 * Second in which the header logo becomes the closing logo. The voice lasts
 * until the end, so it happens before "también es una decisión económica".
 */
export const LOGO_GROWS_AT = 58.1;
