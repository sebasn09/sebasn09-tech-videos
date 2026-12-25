import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  architecture: 3,
  input: 9.4,
  hidden: 14.3,
  prediction: 21.3,
  training: 28.95,
  applications: 42.9,
  closing: 50.7,
});

/** Second in which the header logo becomes the closing logo. */
export const LOGO_GROWS_AT = 54.4;
