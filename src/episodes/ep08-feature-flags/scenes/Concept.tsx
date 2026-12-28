import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { CodeCard } from "../../../components/CodeCard";
import { FlagToggle } from "../../../components/FlagToggle";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { CODE_SIZE, flagCode } from "../code";
import { FLAG } from "../flag";
import { Note } from "../Note";

/** "Esto es posible" */
const ON = 1.35;

export const Concept: React.FC = () => {
  const time = useSeconds();
  const on = progress(time, ON, ON + 0.25);
  const isOn = on > 0.5;
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.45)}>
          <text
            x={540}
            y={502}
            textAnchor="middle"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={56}
            fill={COLORS.text}
          >
            {FLAG}
          </text>
          <FlagToggle x={540} y={640} on={on} scale={2.2} />
          <path
            d="M 540 760 V 812 m -16 -18 l 16 18 l 16 -18"
            fill="none"
            stroke={isOn ? COLORS.brand : COLORS.muted}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <CodeCard
            x={75}
            y={840}
            width={930}
            fontSize={CODE_SIZE}
            lines={flagCode([
              COLORS.text,
              isOn ? COLORS.brand : COLORS.muted,
              COLORS.text,
              isOn ? COLORS.muted : COLORS.text,
            ])}
          />
        </g>
        <Note y={1236} opacity={progress(time, 0.5, 0.8)}>
          La flag decide qué código se ejecuta
        </Note>
      </Canvas>
      <SceneTitle>Feature Flags</SceneTitle>
    </AbsoluteFill>
  );
};
