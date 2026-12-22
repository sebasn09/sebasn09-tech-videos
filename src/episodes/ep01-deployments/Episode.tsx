import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import "../../brand/fonts";
import { LAYOUT } from "../../brand/theme";
import { clamp } from "../../components/animation";
import { Background } from "../../components/Background";
import { BrandLogo } from "../../components/BrandLogo";
import { SceneTransition } from "../../components/SceneTransition";
import { Narration } from "./Narration";
import { BlueGreen } from "./scenes/BlueGreen";
import { Canary } from "./scenes/Canary";
import { Closing } from "./scenes/Closing";
import { Hook } from "./scenes/Hook";
import { Rollback } from "./scenes/Rollback";
import { RollingUpdate } from "./scenes/RollingUpdate";
import { Techniques } from "./scenes/Techniques";
import { sceneTiming, type SceneId } from "./timing";

/** Seconds in which the header logo grows into the closing logo. */
const LOGO_GROWS = [48.9, 49.6] as const;

const EpisodeLogo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = interpolate(
    frame,
    [LOGO_GROWS[0] * fps, LOGO_GROWS[1] * fps],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) },
  );
  const width = 130 + 430 * grow;
  return (
    <BrandLogo
      width={width}
      style={{
        position: "absolute",
        top: LAYOUT.headerY + 295 * grow,
        left: (1080 - width) / 2,
      }}
    />
  );
};

export const Episode: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const at = (id: SceneId) => sceneTiming(id, fps, durationInFrames);
  return (
    <AbsoluteFill>
      <Background />
      <EpisodeLogo />
      <Sequence name="Hook" {...at("hook")}>
        <SceneTransition enter={false}>
          <Hook />
        </SceneTransition>
      </Sequence>
      <Sequence name="Techniques" {...at("techniques")}>
        <SceneTransition>
          <Techniques />
        </SceneTransition>
      </Sequence>
      <Sequence name="Rolling Update" {...at("rollingUpdate")}>
        <SceneTransition>
          <RollingUpdate />
        </SceneTransition>
      </Sequence>
      <Sequence name="Blue-Green" {...at("blueGreen")}>
        <SceneTransition>
          <BlueGreen />
        </SceneTransition>
      </Sequence>
      <Sequence name="Canary Release" {...at("canary")}>
        <SceneTransition>
          <Canary />
        </SceneTransition>
      </Sequence>
      <Sequence name="Rollback" {...at("rollback")}>
        <SceneTransition>
          <Rollback />
        </SceneTransition>
      </Sequence>
      <Sequence name="Closing" {...at("closing")}>
        <SceneTransition exit={false}>
          <Closing />
        </SceneTransition>
      </Sequence>
      <Narration />
    </AbsoluteFill>
  );
};
