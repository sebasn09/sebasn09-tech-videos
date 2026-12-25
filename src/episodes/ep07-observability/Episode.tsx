import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Closing } from "./scenes/Closing";
import { Diagnosis } from "./scenes/Diagnosis";
import { Incident } from "./scenes/Incident";
import { Investigation } from "./scenes/Investigation";
import { Logs } from "./scenes/Logs";
import { Metrics } from "./scenes/Metrics";
import { Observability } from "./scenes/Observability";
import { Store } from "./scenes/Store";
import { Traces } from "./scenes/Traces";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep07-observability-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Incident" {...at("incident")}>
        <SceneTransition enter={false}>
          <Incident />
        </SceneTransition>
      </Sequence>
      <Sequence name="Observability" {...at("observability")}>
        <SceneTransition>
          <Observability />
        </SceneTransition>
      </Sequence>
      <Sequence name="Metrics" {...at("metrics")}>
        <SceneTransition>
          <Metrics />
        </SceneTransition>
      </Sequence>
      <Sequence name="Logs" {...at("logs")}>
        <SceneTransition>
          <Logs />
        </SceneTransition>
      </Sequence>
      <Sequence name="Traces" {...at("traces")}>
        <SceneTransition>
          <Traces />
        </SceneTransition>
      </Sequence>
      <Sequence name="Store" {...at("store")}>
        <SceneTransition>
          <Store />
        </SceneTransition>
      </Sequence>
      <Sequence name="Investigation" {...at("investigation")}>
        <SceneTransition>
          <Investigation />
        </SceneTransition>
      </Sequence>
      <Sequence name="Diagnosis" {...at("diagnosis")}>
        <SceneTransition>
          <Diagnosis />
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
