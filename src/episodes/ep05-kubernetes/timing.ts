import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  containers: 3.95,
  kubernetes: 10.5,
  services: 19.6,
  autoscaling: 28.05,
  recovery: 35.05,
  observability: 41,
  closing: 48.9,
});

/** Second in which the header logo becomes the closing logo. */
export const LOGO_GROWS_AT = 53.4;
