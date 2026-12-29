/** Every `step` frames from 10, plus the last frame of the episode. */
const every = (step, last) => {
  const frames = [];
  for (let frame = 10; frame < last; frame += step) {
    frames.push(frame);
  }
  return [...frames, last];
};

/**
 * What the scripts need to know about each episode:
 *   - output            name of the MP4 that scripts/render.mjs writes in out/.
 *   - audio             the file that plays in the video.
 *   - captionsAudio     the file whose pauses anchor the captions. It is not
 *                       always the one that plays: EP02 uses the original
 *                       recording, and its levelled copy gives other timings.
 *   - regressionFrames  frames compared by scripts/visual-regression.mjs. The
 *                       ones of EP01 and EP02 were chosen by hand; the others
 *                       are regular samples. All of them cover every scene.
 *                       Omit them until the episode is finished.
 */
export const EPISODES = [
  {
    id: "ep01",
    composition: "Ep01-Deployments",
    output: "ep01-deployment-strategies",
    dir: "src/episodes/ep01-deployments",
    audio: "public/audio.mp3",
    captionsAudio: "public/audio.mp3",
    // prettier-ignore
    regressionFrames: [
      0, 60, 125, 163, 200, 245, 300, 350, 450, 560, 606, 690, 760, 860, 960,
      1034, 1068, 1108, 1172, 1195, 1278, 1330, 1410, 1476, 1500, 1525,
    ],
  },
  {
    id: "ep02",
    composition: "Ep02-TestingPyramid",
    output: "ep02-testing-pyramid",
    dir: "src/episodes/ep02-testing-pyramid",
    audio: "public/ep02-testing-pyramid-leveled.mp3",
    captionsAudio: "public/ep02-testing-pyramid.mp3",
    // prettier-ignore
    regressionFrames: [
      0, 60, 130, 163, 195, 250, 300, 350, 395, 430, 500, 560, 640, 720, 760,
      830, 910, 1000, 1050, 1090, 1130, 1195, 1290, 1350, 1400, 1470, 1500,
      1530, 1560, 1608,
    ],
  },
  {
    id: "ep03",
    composition: "Ep03-GitWorkflow",
    output: "ep03-git-workflow",
    dir: "src/episodes/ep03-git-workflow",
    audio: "public/ep03-git-workflow-leveled.mp3",
    captionsAudio: "public/ep03-git-workflow-leveled.mp3",
    regressionFrames: every(55, 1643),
  },
  {
    id: "ep04",
    composition: "Ep04-DevSecOps",
    output: "ep04-devsecops",
    dir: "src/episodes/ep04-devsecops",
    audio: "public/ep04-devsecops-leveled.mp3",
    captionsAudio: "public/ep04-devsecops-leveled.mp3",
    regressionFrames: every(55, 1735),
  },
  {
    id: "ep05",
    composition: "Ep05-Kubernetes",
    output: "ep05-kubernetes",
    dir: "src/episodes/ep05-kubernetes",
    audio: "public/ep05-kubernetes-leveled.mp3",
    captionsAudio: "public/ep05-kubernetes-leveled.mp3",
    regressionFrames: every(55, 1655),
  },
  {
    id: "ep06",
    composition: "Ep06-NeuralNetworks",
    output: "ep06-neural-networks",
    dir: "src/episodes/ep06-neural-networks",
    audio: "public/ep06-neural-networks-leveled.mp3",
    captionsAudio: "public/ep06-neural-networks-leveled.mp3",
    regressionFrames: every(55, 1671),
  },
  {
    id: "ep07",
    composition: "Ep07-Observability",
    output: "ep07-observability",
    dir: "src/episodes/ep07-observability",
    audio: "public/ep07-observability-leveled.mp3",
    captionsAudio: "public/ep07-observability-leveled.mp3",
    // Every 40, not 55, so that its shortest scene also has two frames.
    regressionFrames: every(40, 1806),
  },
  {
    id: "ep08",
    composition: "Ep08-FeatureFlags",
    output: "ep08-feature-flags",
    dir: "src/episodes/ep08-feature-flags",
    audio: "public/ep08-feature-flags-leveled.mp3",
    captionsAudio: "public/ep08-feature-flags-leveled.mp3",
    regressionFrames: every(55, 1657),
  },
  {
    id: "ep09",
    composition: "Ep09-CloudCosts",
    output: "ep09-cloud-costs",
    dir: "src/episodes/ep09-cloud-costs",
    audio: "public/ep09-cloud-costs-leveled.mp3",
    captionsAudio: "public/ep09-cloud-costs-leveled.mp3",
    regressionFrames: every(55, 1822),
  },
  {
    id: "ep10",
    composition: "Ep10-RestApi",
    output: "ep10-rest-api",
    dir: "src/episodes/ep10-rest-api",
    audio: "public/ep10-rest-api-leveled.mp3",
    captionsAudio: "public/ep10-rest-api-leveled.mp3",
    regressionFrames: every(55, 1967),
  },
  {
    id: "ep11",
    composition: "Ep11-Rag",
    output: "ep11-rag",
    dir: "src/episodes/ep11-rag",
    audio: "public/ep11-rag-leveled.mp3",
    captionsAudio: "public/ep11-rag-leveled.mp3",
    regressionFrames: every(55, 1897),
  },
];

/** Episodes with the given ids, or all of them when there are none. */
export const selectEpisodes = (ids) => {
  const unknown = ids.filter((id) => !EPISODES.some((e) => e.id === id));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown episode: ${unknown.join(", ")}. Use ${EPISODES.map((e) => e.id).join(", ")}.`,
    );
  }
  return EPISODES.filter((e) => ids.length === 0 || ids.includes(e.id));
};
