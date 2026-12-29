import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Closing } from "./scenes/Closing";
import { Consult } from "./scenes/Consult";
import { Create } from "./scenes/Create";
import { Design } from "./scenes/Design";
import { Example } from "./scenes/Example";
import { Exchange } from "./scenes/Exchange";
import { Hook } from "./scenes/Hook";
import { ReplaceAndDelete } from "./scenes/ReplaceAndDelete";
import { Rest } from "./scenes/Rest";
import { StatusCodes } from "./scenes/StatusCodes";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep10-rest-api-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Rest" {...at("rest")}>
        <SceneTransition>
          <Rest />
        </SceneTransition>
      </Sequence>
      <Sequence name="Example" {...at("example")}>
        <SceneTransition>
          <Example />
        </SceneTransition>
      </Sequence>
      <Sequence name="Consult" {...at("consult")}>
        <SceneTransition>
          <Consult />
        </SceneTransition>
      </Sequence>
      <Sequence name="Create" {...at("create")}>
        <SceneTransition>
          <Create />
        </SceneTransition>
      </Sequence>
      <Sequence name="ReplaceAndDelete" {...at("replaceAndDelete")}>
        <SceneTransition>
          <ReplaceAndDelete />
        </SceneTransition>
      </Sequence>
      <Sequence name="Exchange" {...at("exchange")}>
        <SceneTransition>
          <Exchange />
        </SceneTransition>
      </Sequence>
      <Sequence name="StatusCodes" {...at("statusCodes")}>
        <SceneTransition>
          <StatusCodes />
        </SceneTransition>
      </Sequence>
      <Sequence name="Design" {...at("design")}>
        <SceneTransition>
          <Design />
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
