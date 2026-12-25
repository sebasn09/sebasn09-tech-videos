import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  incident: 0,
  observability: 6.3,
  metrics: 8.95,
  logs: 18.05,
  traces: 23.9,
  store: 30.15,
  investigation: 35.45,
  diagnosis: 47.7,
  closing: 53.2,
});

/**
 * Second in which the header logo becomes the closing logo. The voice lasts
 * until the end, so it happens during the last sentence.
 */
export const LOGO_GROWS_AT = 57.8;
