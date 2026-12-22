import { COLORS, FONTS } from "../brand/theme";
import { LEVELS, PYRAMID } from "./Pyramid";

/** How a tool relates to a level: its common use, a possible one, or none. */
export type ToolUse = "usual" | "possible" | "none";

const SCALE = 0.29;

/** Swatch shared by the small pyramids and their legend. */
export const toolUseStyle = (use: ToolUse) => ({
  fill: use === "usual" ? COLORS.brand : "transparent",
  // The surface color separates two filled levels.
  stroke: { usual: COLORS.surface, possible: COLORS.brand, none: COLORS.line }[
    use
  ],
  strokeDasharray: use === "possible" ? "10 9" : undefined,
});

/** Testing tool with its context and the levels it covers. In an <svg>. */
export const ToolCard: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly name: string;
  readonly context: string;
  /** From the base (unit) to the top (E2E). */
  readonly uses: readonly [ToolUse, ToolUse, ToolUse];
  /** Emphasis of each level, 0-1. */
  readonly emphasis?: readonly [number, number, number];
  readonly active?: number;
}> = ({
  x,
  y,
  width,
  height,
  name,
  context,
  uses,
  emphasis = [0, 0, 0],
  active = 0,
}) => {
  const center = width - 150;
  const half = (v: number) =>
    ((v / PYRAMID.height) * PYRAMID.width * SCALE) / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx={24}
        fill={COLORS.surface}
        stroke={COLORS.line}
        strokeWidth={3}
      />
      <rect
        width={width}
        height={height}
        rx={24}
        fill="none"
        stroke={COLORS.text}
        strokeWidth={4}
        opacity={active}
      />
      <text
        x={40}
        y={height / 2 - 2}
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={72}
        letterSpacing={-2}
        fill={COLORS.text}
      >
        {name}
      </text>
      <text
        x={42}
        y={height / 2 + 52}
        fontFamily={FONTS.sans}
        fontWeight={500}
        fontSize={36}
        fill={COLORS.stable}
      >
        {context}
      </text>
      <g
        transform={`translate(${center} ${(height - PYRAMID.height * SCALE) / 2})`}
      >
        {LEVELS.map(({ name: level, top, bottom }, i) => {
          const a = half(top);
          const b = half(bottom);
          const e = uses[i] === "none" ? 0 : emphasis[i];
          return (
            <path
              key={level}
              d={`M ${-a} ${top * SCALE} H ${a} L ${b} ${bottom * SCALE} H ${-b} Z`}
              {...toolUseStyle(uses[i])}
              stroke={e > 0.5 ? COLORS.text : toolUseStyle(uses[i]).stroke}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </g>
  );
};
