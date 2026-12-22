/**
 * Builds the timing of an episode from the second in which each scene starts.
 * Starts should fall in pauses of the narration. Scenes never overlap, and the
 * last one fills the rest of the episode.
 */
export const createSceneTiming = <Id extends string>(
  starts: Readonly<Record<Id, number>>,
) => {
  const ids = Object.keys(starts) as Id[];
  return (id: Id, fps: number, total: number) => {
    const next = ids[ids.indexOf(id) + 1];
    const from = Math.round(starts[id] * fps);
    const end = next ? Math.round(starts[next] * fps) : total;
    return { from, durationInFrames: end - from };
  };
};
