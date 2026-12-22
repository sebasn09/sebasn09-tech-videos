import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Autoscaling } from "./scenes/Autoscaling";
import { Closing } from "./scenes/Closing";
import { Containers } from "./scenes/Containers";
import { Hook } from "./scenes/Hook";
import { KubernetesScene } from "./scenes/KubernetesScene";
import { Observability } from "./scenes/Observability";
import { Recovery } from "./scenes/Recovery";
import { Services } from "./scenes/Services";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep05-kubernetes-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Containers" {...at("containers")}>
        <SceneTransition>
          <Containers />
        </SceneTransition>
      </Sequence>
      <Sequence name="Kubernetes" {...at("kubernetes")}>
        <SceneTransition>
          <KubernetesScene />
        </SceneTransition>
      </Sequence>
      <Sequence name="Services" {...at("services")}>
        <SceneTransition>
          <Services />
        </SceneTransition>
      </Sequence>
      <Sequence name="Autoscaling" {...at("autoscaling")}>
        <SceneTransition>
          <Autoscaling />
        </SceneTransition>
      </Sequence>
      <Sequence name="Recovery" {...at("recovery")}>
        <SceneTransition>
          <Recovery />
        </SceneTransition>
      </Sequence>
      <Sequence name="Observability" {...at("observability")}>
        <SceneTransition>
          <Observability />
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
