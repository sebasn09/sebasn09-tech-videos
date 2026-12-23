import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";

/** Seconds from the start of the scene. */
const BOX = 0.6;

/** Diagrams go inside the canvas, between y = 420 and y = 1250. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <SceneTitle>Topic</SceneTitle>
      <Canvas>
        <rect
          x={340}
          y={640}
          width={400}
          height={400}
          rx={24}
          fill={COLORS.surface}
          stroke={COLORS.brand}
          strokeWidth={4}
          opacity={progress(time, BOX, BOX + 0.4)}
        />
      </Canvas>
    </AbsoluteFill>
  );
};
