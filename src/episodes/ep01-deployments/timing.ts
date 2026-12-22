/**
 * Scene boundaries in seconds of the narration (public/audio.mp3). They fall in
 * its real pauses, and scenes never overlap, so the audio never shifts.
 */
const STARTS = {
  hook: 0,
  techniques: 5.4,
  rollingUpdate: 9.9,
  blueGreen: 20.1,
  canary: 28,
  rollback: 35.8,
  closing: 43.7,
} as const;

export type SceneId = keyof typeof STARTS;

/** `from` and `durationInFrames` of a scene. The last one fills the episode. */
export const sceneTiming = (id: SceneId, fps: number, total: number) => {
  const ids = Object.keys(STARTS) as SceneId[];
  const next = ids[ids.indexOf(id) + 1];
  const from = Math.round(STARTS[id] * fps);
  const end = next ? Math.round(STARTS[next] * fps) : total;
  return { from, durationInFrames: end - from };
};
