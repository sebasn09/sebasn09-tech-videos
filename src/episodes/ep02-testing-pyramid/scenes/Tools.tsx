import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import {
  ToolCard,
  toolUseStyle,
  type ToolUse,
} from "../../../components/ToolCard";

/**
 * Common and possible uses, from unit to E2E. None of the tools belongs to a
 * single level: Pytest and Jest can drive a browser through other libraries,
 * and Playwright can also test an API directly.
 */
const TOOLS: {
  name: string;
  context: string;
  uses: readonly [ToolUse, ToolUse, ToolUse];
  at: number;
}[] = [
  {
    name: "Pytest",
    context: "Python",
    uses: ["usual", "usual", "possible"],
    at: 1.4,
  },
  {
    name: "Jest",
    context: "JavaScript y TypeScript",
    uses: ["usual", "usual", "possible"],
    at: 2.45,
  },
  {
    name: "Playwright",
    context: "Navegadores web",
    uses: ["none", "possible", "usual"],
    at: 3.25,
  },
];

/** "automatizar estos distintos niveles" */
const LEVEL_PULSES = [5.2, 5.75, 6.3];

const LEGEND: { use: ToolUse; label: string; x: number }[] = [
  { use: "usual", label: "Uso habitual", x: 175 },
  { use: "possible", label: "También posible", x: 570 },
];

export const Tools: React.FC = () => {
  const time = useSeconds();
  const [unit, integration, endToEnd] = LEVEL_PULSES.map((at) =>
    pulse(time, at, 0.75),
  );
  const legend = progress(time, 3.7, 4.1);
  return (
    <AbsoluteFill>
      <Canvas>
        {TOOLS.map(({ name }, i) => (
          <rect
            key={name}
            x={130}
            y={450 + i * 244}
            width={820}
            height={220}
            rx={24}
            fill="none"
            stroke={COLORS.muted}
            strokeWidth={4}
            strokeDasharray="14 14"
            opacity={0.6 * progress(time, 0.2 + i * 0.15, 0.6 + i * 0.15)}
          />
        ))}
        {TOOLS.map(({ at, ...tool }, i) => {
          const shown = progress(time, at - 0.15, at + 0.3);
          return (
            <g
              key={tool.name}
              opacity={shown}
              transform={`translate(${(1 - shown) * 100} 0)`}
            >
              <ToolCard
                {...tool}
                x={130}
                y={450 + i * 244}
                width={820}
                height={220}
                active={pulse(time, at, 0.9)}
                emphasis={[unit, integration, endToEnd]}
              />
            </g>
          );
        })}
        <g opacity={legend}>
          {LEGEND.map(({ use, label, x }) => (
            <g key={use}>
              <rect
                x={x}
                y={1196}
                width={42}
                height={34}
                rx={6}
                strokeWidth={4}
                {...toolUseStyle(use)}
              />
              <text
                x={x + 60}
                y={1226}
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={36}
                fill={COLORS.text}
              >
                {label}
              </text>
            </g>
          ))}
        </g>
      </Canvas>
      <SceneTitle delay={0.2}>Herramientas</SceneTitle>
    </AbsoluteFill>
  );
};
