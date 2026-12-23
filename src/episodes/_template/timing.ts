import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  closing: 5,
});

/** Second in which the header logo becomes the closing logo. */
export const LOGO_GROWS_AT = 8;
