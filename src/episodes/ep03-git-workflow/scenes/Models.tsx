import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ModelGraph } from "../ModelGraph";

const MODELS = [
  { model: "git-flow", name: "Git Flow", y: 440 },
  { model: "trunk", name: "Trunk-Based Development", y: 860 },
] as const;

/** Both models grow at the same time and with the same size. */
export const Models: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        {MODELS.map(({ model, name, y }) => (
          <g key={model} opacity={progress(time, 0.3, 0.6)}>
            <text
              x={140}
              y={y + 44}
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={44}
              fill={COLORS.text}
            >
              {name}
            </text>
            <ModelGraph
              model={model}
              x={140}
              y={y + 80}
              axis={model === "trunk"}
              drawn={progress(time, 0.5, 2.6, (t) => t)}
            />
          </g>
        ))}
      </Canvas>
      <SceneTitle fontSize={88}>Modelos con Git</SceneTitle>
    </AbsoluteFill>
  );
};
