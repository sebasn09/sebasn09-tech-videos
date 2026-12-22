import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Closing } from "./scenes/Closing";
import { ContainerScan } from "./scenes/ContainerScan";
import { DevSecOps } from "./scenes/DevSecOps";
import { Hook } from "./scenes/Hook";
import { Sast } from "./scenes/Sast";
import { Sca } from "./scenes/Sca";
import { Secrets } from "./scenes/Secrets";
import { SecurityGate } from "./scenes/SecurityGate";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep04-devsecops-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="DevSecOps" {...at("devSecOps")}>
        <SceneTransition>
          <DevSecOps />
        </SceneTransition>
      </Sequence>
      <Sequence name="SAST" {...at("sast")}>
        <SceneTransition>
          <Sast />
        </SceneTransition>
      </Sequence>
      <Sequence name="SCA" {...at("sca")}>
        <SceneTransition>
          <Sca />
        </SceneTransition>
      </Sequence>
      <Sequence name="Container Scanning" {...at("container")}>
        <SceneTransition>
          <ContainerScan />
        </SceneTransition>
      </Sequence>
      <Sequence name="Secret Detection" {...at("secrets")}>
        <SceneTransition>
          <Secrets />
        </SceneTransition>
      </Sequence>
      {/* The result of the gate continues in the closing, without a cut. */}
      <Sequence name="Security Gate" {...at("gate")}>
        <SceneTransition exit={false}>
          <SecurityGate />
        </SceneTransition>
      </Sequence>
      <Sequence name="Closing" {...at("closing")}>
        <SceneTransition enter={false} exit={false}>
          <Closing />
        </SceneTransition>
      </Sequence>
    </EpisodeShell>
  );
};
