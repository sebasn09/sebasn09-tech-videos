import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { CodeCard } from "../../../components/CodeCard";
import { Connection } from "../../../components/Connection";
import { mix, progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { StackNode } from "../../../components/StackNode";
import { PyramidFocus } from "../PyramidFocus";

/** Seconds from the start of the scene. */
const FOCUS_ENDS = 2.45;
const CODE = 2.9; // "Verifican pequeñas piezas"
const INPUTS = 3.7;
const RESULT = 4.5; // "de código"
const ISOLATED = 5.4; // "de forma aislada"
const FAST = 7.3; // "generalmente son rápidas"

const FLOW_Y = 800;
const FUNCTION = { x: 400, y: FLOW_Y - 75, width: 280, height: 150 };

const Chip: React.FC<{
  x: number;
  y: number;
  text: string;
  opacity?: number;
  color?: string;
}> = ({ x, y, text, opacity = 1, color = COLORS.stable }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <rect
      x={-70}
      y={-38}
      width={140}
      height={76}
      rx={18}
      fill={COLORS.surface}
      stroke={color}
      strokeWidth={4}
    />
    <text
      y={15}
      textAnchor="middle"
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={44}
      fill={COLORS.text}
    >
      {text}
    </text>
  </g>
);

const Expectation: React.FC<{ x: number; label: string; shown: number }> = ({
  x,
  label,
  shown,
}) => (
  <g opacity={shown} fontFamily={FONTS.sans} textAnchor="middle">
    <text x={x} y={972} fontWeight={500} fontSize={36} fill={COLORS.stable}>
      {label}
    </text>
    <text
      x={x}
      y={1038}
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={64}
      fill={COLORS.text}
    >
      90
    </text>
  </g>
);

export const UnitTests: React.FC = () => {
  const time = useSeconds();
  const content = progress(time, CODE - 0.2, CODE + 0.2);
  const enter = progress(time, INPUTS + 0.25, RESULT - 0.05);
  const result = progress(time, RESULT, RESULT + 0.35);
  const working = pulse(time, RESULT - 0.25, 0.7);
  const isolated = progress(time, ISOLATED, ISOLATED + 0.5);
  const outsideGone = progress(time, FAST - 0.35, FAST - 0.1);
  const inputs = [
    { text: "100", y: FLOW_Y - 50 },
    { text: "0.1", y: FLOW_Y + 50 },
  ];

  return (
    <AbsoluteFill>
      <Canvas>
        <PyramidFocus level={0} lightsAt={0.4} leavesAt={FOCUS_ENDS} />
        <g opacity={content}>
          <CodeCard
            x={130}
            y={460}
            width={820}
            fontSize={33}
            typed={progress(time, CODE, CODE + 0.8, (t) => t)}
            lines={[
              [
                { text: "function ", color: COLORS.brand },
                { text: "calcularTotal", color: COLORS.text },
                "(precio, dto) {",
              ],
              [
                { text: "  return ", color: COLORS.brand },
                "precio * (1 - dto);",
              ],
              ["}"],
            ]}
          />

          <Connection
            from={{ x: 270, y: FLOW_Y }}
            to={{ x: FUNCTION.x, y: FLOW_Y }}
            axis="horizontal"
          />
          <Connection
            from={{ x: FUNCTION.x + FUNCTION.width, y: FLOW_Y }}
            to={{ x: 810, y: FLOW_Y }}
            axis="horizontal"
          />
          {inputs.map(({ text, y }) => (
            <g key={text}>
              <Chip
                x={200}
                y={y}
                text={text}
                opacity={progress(time, INPUTS - 0.2, INPUTS + 0.1)}
              />
              {enter > 0 && enter < 1 ? (
                <circle
                  cx={mix(270, FUNCTION.x + 40, enter)}
                  cy={mix(y, FLOW_Y, enter)}
                  r={11}
                  fill={COLORS.text}
                />
              ) : null}
            </g>
          ))}
          <rect
            {...FUNCTION}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.brand}
            strokeWidth={5}
          />
          <rect
            {...FUNCTION}
            rx={24}
            fill={COLORS.brand}
            opacity={0.15 + 0.5 * working}
          />
          <text
            x={540}
            y={FLOW_Y + 26}
            textAnchor="middle"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={76}
            fill={COLORS.text}
          >
            f(x)
          </text>
          <Chip
            x={880}
            y={FLOW_Y}
            text="90"
            opacity={result}
            color={COLORS.brand}
          />
          <rect
            x={FUNCTION.x - 24}
            y={FUNCTION.y - 24}
            width={FUNCTION.width + 48}
            height={FUNCTION.height + 48}
            rx={36}
            fill="none"
            stroke={COLORS.text}
            strokeWidth={5}
            strokeDasharray="16 12"
            opacity={isolated}
          />

          <Expectation
            x={330}
            label="Esperado"
            shown={progress(time, INPUTS, INPUTS + 0.3)}
          />
          <Expectation x={750} label="Obtenido" shown={result} />
          <text
            x={540}
            y={1036}
            textAnchor="middle"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={64}
            fill={COLORS.brand}
            opacity={result}
          >
            =
          </text>
          <CheckBadge
            x={860}
            y={1016}
            progress={progress(time, RESULT + 0.3, RESULT + 0.65)}
          />

          {/* Real dependencies stay out of the test. */}
          <g
            opacity={
              progress(time, ISOLATED + 0.1, ISOLATED + 0.5) * (1 - outsideGone)
            }
          >
            {(
              [
                { x: 190, kind: "api", name: "API" },
                { x: 710, kind: "database", name: "Datos" },
              ] as const
            ).map((node) => (
              <g key={node.name} opacity={0.5}>
                <StackNode
                  {...node}
                  y={1100}
                  width={180}
                  height={130}
                  compact
                />
              </g>
            ))}
            <text
              x={540}
              y={1180}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={40}
              fill={COLORS.stable}
            >
              Fuera de
              <tspan x={540} dy={46}>
                la prueba
              </tspan>
            </text>
          </g>

          {/* Many cases finish almost at once. */}
          {new Array(20).fill(0).map((_, i) => {
            const at = FAST + i * 0.055;
            const done = progress(time, at + 0.12, at + 0.22);
            return (
              <g
                key={i}
                transform={`translate(${131 + (i % 10) * 83} ${1100 + Math.floor(i / 10) * 72})`}
                opacity={progress(time, FAST - 0.15, FAST)}
              >
                <rect
                  width={71}
                  height={58}
                  rx={12}
                  fill={COLORS.surface}
                  stroke={done > 0.5 ? COLORS.text : COLORS.line}
                  strokeWidth={4}
                />
                <path
                  d="M 22 30 L 32 40 L 50 19"
                  fill="none"
                  stroke={COLORS.text}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={done}
                />
              </g>
            );
          })}
        </g>
      </Canvas>
      <SceneTitle delay={FOCUS_ENDS + 0.35} fontSize={92}>
        Pruebas unitarias
      </SceneTitle>
    </AbsoluteFill>
  );
};
