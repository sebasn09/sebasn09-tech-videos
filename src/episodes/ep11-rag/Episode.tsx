import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Applications } from "./scenes/Applications";
import { Closing } from "./scenes/Closing";
import { Generation } from "./scenes/Generation";
import { Hook } from "./scenes/Hook";
import { Indexing } from "./scenes/Indexing";
import { Introduction } from "./scenes/Introduction";
import { Knowledge } from "./scenes/Knowledge";
import { Retrieval } from "./scenes/Retrieval";
import { Training } from "./scenes/Training";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep11-rag-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Introduction" {...at("introduction")}>
        <SceneTransition>
          <Introduction />
        </SceneTransition>
      </Sequence>
      <Sequence name="Knowledge" {...at("knowledge")}>
        <SceneTransition>
          <Knowledge />
        </SceneTransition>
      </Sequence>
      <Sequence name="Indexing" {...at("indexing")}>
        <SceneTransition>
          <Indexing />
        </SceneTransition>
      </Sequence>
      <Sequence name="Retrieval" {...at("retrieval")}>
        <SceneTransition>
          <Retrieval />
        </SceneTransition>
      </Sequence>
      <Sequence name="Generation" {...at("generation")}>
        <SceneTransition>
          <Generation />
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
