import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp } from "./animation";

/** Main title of a scene. `delay` is in seconds. */
export const SceneTitle: React.FC<{
  readonly children: string;
  readonly delay?: number;
  readonly fontSize?: number;
}> = ({ children, delay = 0.2, fontSize = 100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = delay * fps;
  return (
    <Interactive.Div
      name="Scene title"
      style={{
        position: "absolute",
        top: 308,
        left: 60,
        right: 60,
        height: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
        fontFamily: "Inter",
        fontWeight: 800,
        fontSize,
        letterSpacing: -3,
        lineHeight: 1,
        color: "#FFFFFF",
        opacity: interpolate(frame, [start, start + 0.4 * fps], [0, 1], clamp),
        translate: interpolate(
          frame,
          [start, start + 0.6 * fps],
          ["0px 40px", "0px 0px"],
          { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) },
        ),
      }}
    >
      {children}
    </Interactive.Div>
  );
};
