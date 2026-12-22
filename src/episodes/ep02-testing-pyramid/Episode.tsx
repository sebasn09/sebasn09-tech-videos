import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Closing } from "./scenes/Closing";
import { EndToEndTests } from "./scenes/EndToEndTests";
import { Hook } from "./scenes/Hook";
import { IntegrationTests } from "./scenes/IntegrationTests";
import { PyramidBuild } from "./scenes/PyramidBuild";
import { Tools } from "./scenes/Tools";
import { UnitTests } from "./scenes/UnitTests";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep02-testing-pyramid-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      {/* The pyramid stays in place between these two scenes. */}
      <Sequence name="Pyramid" {...at("pyramid")}>
        <SceneTransition exit={false}>
          <PyramidBuild />
        </SceneTransition>
      </Sequence>
      <Sequence name="Unit tests" {...at("unit")}>
        <SceneTransition enter={false}>
          <UnitTests />
        </SceneTransition>
      </Sequence>
      <Sequence name="Integration tests" {...at("integration")}>
        <SceneTransition>
          <IntegrationTests />
        </SceneTransition>
      </Sequence>
      <Sequence name="End-to-end tests" {...at("endToEnd")}>
        <SceneTransition>
          <EndToEndTests />
        </SceneTransition>
      </Sequence>
      <Sequence name="Tools" {...at("tools")}>
        <SceneTransition>
          <Tools />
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
