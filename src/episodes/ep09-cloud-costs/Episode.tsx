import { Sequence, useVideoConfig } from "remotion";
import { EpisodeShell } from "../../components/EpisodeShell";
import { SceneTransition } from "../../components/SceneTransition";
import captions from "./data/captions.json";
import { Balance } from "./scenes/Balance";
import { Billing } from "./scenes/Billing";
import { Closing } from "./scenes/Closing";
import { Drivers } from "./scenes/Drivers";
import { Growth } from "./scenes/Growth";
import { Infrastructure } from "./scenes/Infrastructure";
import { Invoice } from "./scenes/Invoice";
import { Optimization } from "./scenes/Optimization";
import { LOGO_GROWS_AT, sceneTiming } from "./timing";

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: Parameters<typeof sceneTiming>[0]) =>
    sceneTiming(id, fps, durationInFrames);
  return (
    <EpisodeShell
      audio="ep09-cloud-costs-leveled.mp3"
      captions={captions}
      logoGrowsAt={LOGO_GROWS_AT}
    >
      <Sequence name="Invoice" {...at("invoice")}>
        <SceneTransition enter={false}>
          <Invoice />
        </SceneTransition>
      </Sequence>
      <Sequence name="Infrastructure" {...at("infrastructure")}>
        <SceneTransition>
          <Infrastructure />
        </SceneTransition>
      </Sequence>
      <Sequence name="Billing" {...at("billing")}>
        <SceneTransition>
          <Billing />
        </SceneTransition>
      </Sequence>
      <Sequence name="Growth" {...at("growth")}>
        <SceneTransition>
          <Growth />
        </SceneTransition>
      </Sequence>
      <Sequence name="Drivers" {...at("drivers")}>
        <SceneTransition>
          <Drivers />
        </SceneTransition>
      </Sequence>
      <Sequence name="Optimization" {...at("optimization")}>
        <SceneTransition>
          <Optimization />
        </SceneTransition>
      </Sequence>
      <Sequence name="Balance" {...at("balance")}>
        <SceneTransition>
          <Balance />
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
