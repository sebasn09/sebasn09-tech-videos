import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  pyramid: 5.5,
  unit: 10.6,
  integration: 19.9,
  endToEnd: 31.2,
  tools: 39.5,
  closing: 47.1,
});

/** Second in which the header logo becomes the closing logo. */
export const LOGO_GROWS_AT = 51.7;
