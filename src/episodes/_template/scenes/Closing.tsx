import { AbsoluteFill, Interactive } from "remotion";
import { useSeconds } from "../../../components/animation";
import { progress } from "../../../components/motion";

/** Seconds from the start of the scene: right after the logo has grown. */
const NAME = 3.5;

/** The logo grows in EpisodeShell; the scene leaves that space free. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 815,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: progress(time, NAME, NAME + 0.3),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
