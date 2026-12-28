import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  concept: 5.25,
  payments: 8.8,
  control: 15.8,
  rollout: 22.75,
  killSwitch: 31.85,
  release: 37.95,
  benefits: 43.7,
  cleanup: 49.15,
});

/**
 * Second in which the header logo becomes the closing logo. The voice lasts
 * until the end, so it happens on "cuando dejan de ser necesarias".
 */
export const LOGO_GROWS_AT = 53.25;
