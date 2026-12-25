import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Applications } from "./scenes/Applications";
import { Architecture } from "./scenes/Architecture";
import { Closing } from "./scenes/Closing";
import { HiddenLayers } from "./scenes/HiddenLayers";
import { Hook } from "./scenes/Hook";
import { Input } from "./scenes/Input";
import { Prediction } from "./scenes/Prediction";
import { Training } from "./scenes/Training";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep06-neural-networks-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Architecture" {...at("architecture")}>
        <SceneTransition>
          <Architecture />
        </SceneTransition>
      </Sequence>
      <Sequence name="Input" {...at("input")}>
        <SceneTransition>
          <Input />
        </SceneTransition>
      </Sequence>
      <Sequence name="Hidden layers" {...at("hidden")}>
        <SceneTransition>
          <HiddenLayers />
        </SceneTransition>
      </Sequence>
      <Sequence name="Prediction" {...at("prediction")}>
        <SceneTransition>
          <Prediction />
        </SceneTransition>
      </Sequence>
      <Sequence name="Training" {...at("training")}>
        <SceneTransition>
          <Training />
        </SceneTransition>
      </Sequence>
      <Sequence name="Applications" {...at("applications")}>
        <SceneTransition>
          <Applications />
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
