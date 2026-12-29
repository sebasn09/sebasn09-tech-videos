import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  rest: 3.45,
  example: 8.2,
  consult: 12.4,
  create: 19.45,
  replaceAndDelete: 23.4,
  exchange: 31.7,
  statusCodes: 42,
  design: 51.65,
  closing: 59.95,
});

/**
 * Second in which the header logo becomes the closing logo, during
 * "aplicaciones construidas con tecnologías diferentes".
 */
export const LOGO_GROWS_AT = 62.95;
