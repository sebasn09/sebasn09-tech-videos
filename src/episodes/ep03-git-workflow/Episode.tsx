import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Closing } from "./scenes/Closing";
import { Common } from "./scenes/Common";
import { GitFlow } from "./scenes/GitFlow";
import { Hook } from "./scenes/Hook";
import { Integration } from "./scenes/Integration";
import { Models } from "./scenes/Models";
import { TrunkBased } from "./scenes/TrunkBased";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep03-git-workflow-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Models" {...at("models")}>
        <SceneTransition>
          <Models />
        </SceneTransition>
      </Sequence>
      <Sequence name="Git Flow" {...at("gitFlow")}>
        <SceneTransition>
          <GitFlow />
        </SceneTransition>
      </Sequence>
      <Sequence name="Trunk-Based Development" {...at("trunk")}>
        <SceneTransition>
          <TrunkBased />
        </SceneTransition>
      </Sequence>
      <Sequence name="Continuous integration" {...at("integration")}>
        <SceneTransition>
          <Integration />
        </SceneTransition>
      </Sequence>
      <Sequence name="In common" {...at("common")}>
        <SceneTransition>
          <Common />
        </SceneTransition>
      </Sequence>
      <Sequence name="Closing" {...at("closing")}>
        <SceneTransition exit={false}>
          <Closing />
        </SceneTransition>
      </Sequence>
    </EpisodeShell>
  );
};
