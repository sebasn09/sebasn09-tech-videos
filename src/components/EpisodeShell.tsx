import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import "../brand/fonts";
import { LAYOUT } from "../brand/theme";
import { clamp } from "./animation";
import { Background } from "./Background";
import { BrandLogo } from "./BrandLogo";
import { Captions } from "./Captions";

const EpisodeLogo: React.FC<{ growsAt: number }> = ({ growsAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = interpolate(
    frame,
    [growsAt * fps, (growsAt + 0.7) * fps],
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

/**
 * What every episode shares: background, logo, narration and captions. The
 * scenes go inside, as sequences in narration time.
 */
export const EpisodeShell: React.FC<{
  /** File inside public/. */
  readonly audio: string;
  readonly captions: Caption[];
  /** Second in which the header logo grows into the closing logo. */
  readonly logoGrowsAt: number;
  readonly children: React.ReactNode;
}> = ({ audio, captions, logoGrowsAt, children }) => (
  <AbsoluteFill>
    <Background />
    <EpisodeLogo growsAt={logoGrowsAt} />
    {children}
    <Audio name="Narration" src={staticFile(audio)} />
    <Captions captions={captions} />
  </AbsoluteFill>
);
