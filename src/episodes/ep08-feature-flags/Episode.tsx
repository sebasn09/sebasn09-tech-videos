import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Benefits } from "./scenes/Benefits";
import { Cleanup } from "./scenes/Cleanup";
import { Concept } from "./scenes/Concept";
import { Control } from "./scenes/Control";
import { Hook } from "./scenes/Hook";
import { KillSwitch } from "./scenes/KillSwitch";
import { Payments } from "./scenes/Payments";
import { Release } from "./scenes/Release";
import { Rollout } from "./scenes/Rollout";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep08-feature-flags-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Concept" {...at("concept")}>
        <SceneTransition>
          <Concept />
        </SceneTransition>
      </Sequence>
      <Sequence name="Payments" {...at("payments")}>
        <SceneTransition>
          <Payments />
        </SceneTransition>
      </Sequence>
      <Sequence name="Control" {...at("control")}>
        <SceneTransition>
          <Control />
        </SceneTransition>
      </Sequence>
      <Sequence name="Rollout" {...at("rollout")}>
        <SceneTransition>
          <Rollout />
        </SceneTransition>
      </Sequence>
      <Sequence name="KillSwitch" {...at("killSwitch")}>
        <SceneTransition>
          <KillSwitch />
        </SceneTransition>
      </Sequence>
      <Sequence name="Release" {...at("release")}>
        <SceneTransition>
          <Release />
        </SceneTransition>
      </Sequence>
      <Sequence name="Benefits" {...at("benefits")}>
        <SceneTransition>
          <Benefits />
        </SceneTransition>
      </Sequence>
      <Sequence name="Cleanup" {...at("cleanup")}>
        <SceneTransition exit={false}>
          <Cleanup />
        </SceneTransition>
      </Sequence>
    </EpisodeShell>
  );
};
