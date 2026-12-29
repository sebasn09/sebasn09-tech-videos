import { createSceneTiming } from "../../components/sceneTiming";

/** Seconds of the narration in which each scene starts, all in real pauses. */
export const sceneTiming = createSceneTiming({
  hook: 0,
  introduction: 7.5,
  knowledge: 13.3,
  indexing: 19.95,
  retrieval: 28.25,
  generation: 35.95,
  training: 41.05,
  applications: 47.75,
  closing: 55.15,
});

/**
 * Second in which the header logo becomes the closing logo, during
 * "generar respuestas mejor fundamentadas".
 */
export const LOGO_GROWS_AT = 60.45;
