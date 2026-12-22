import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp } from "./animation";

/**
 * Slides a scene in from the right and out to the left within its own time, so
 * scenes never overlap and the narration never shifts.
 */
export const SceneTransition: React.FC<{
  readonly enter?: boolean;
  readonly exit?: boolean;
  readonly children: React.ReactNode;
}> = ({ enter = true, exit = true, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inEnd = 0.3 * fps;
  const outStart = durationInFrames - 0.2 * fps;
  const entering = enter
    ? interpolate(frame, [0, inEnd], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const leaving = exit
    ? interpolate(frame, [outStart, durationInFrames], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      })
    : 0;
  return (
    <AbsoluteFill
      style={{
        opacity: entering * (1 - leaving),
        translate: `${(1 - entering) * 120 - leaving * 120}px 0px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
