import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  models: 6.15,
  gitFlow: 9.75,
  trunk: 24.3,
  integration: 35.65,
  common: 41.3,
  closing: 48.2,
});

/** Second in which the header logo becomes the closing logo. */
export const LOGO_GROWS_AT = 53;
