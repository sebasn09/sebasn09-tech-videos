import { AbsoluteFill, Interactive } from "remotion";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Lifecycle } from "../../../components/Lifecycle";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { GateView } from "../GateView";
import { STARTS } from "../timing";

/** Seconds from the start of the scene. */
const LAST_STEP = 1.9; // "el último paso"
const ALL = 3.4; // "sino parte de todo el proceso"
const LEAVES = 3.6; // the logo grows right after
const LAST = 5;

/** The validated result stays while security spreads over the cycle. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const details = 1 - progress(time, 0.3, 0.65);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - progress(time, LEAVES, LEAVES + 0.35)}>
          <GateView
            time={time + STARTS.closing - STARTS.gate}
            details={details}
          />
        </g>
        <Lifecycle
          y={968}
          cardHeight={104}
          rowGap={60}
          drawn={progress(time, 0.7, 1.7, (t) => t)}
          shields={[0, 1, 2, 3, 4, LAST].map((i) =>
            i === LAST
              ? progress(time, LAST_STEP, LAST_STEP + 0.35)
              : progress(time, ALL + i * 0.17, ALL + 0.35 + i * 0.17),
          )}
        />
      </Canvas>
      <AbsoluteFill style={{ opacity: details }}>
        <SceneTitle delay={-1}>Security Gate</SceneTitle>
      </AbsoluteFill>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 830,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: progress(time, 4.4, 4.7),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
