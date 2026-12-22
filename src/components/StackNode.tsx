import { interpolateColors } from "remotion";
import { COLORS, FONTS } from "../brand/theme";

export type StackKind = "ui" | "api" | "logic" | "database";

const ICONS: Record<StackKind, React.ReactNode> = {
  ui: <path d="M -30 -24 H 30 V 24 H -30 Z M -30 -9 H 30" />,
  api: <path d="M -12 -24 L -32 0 L -12 24 M 12 -24 L 32 0 L 12 24" />,
  logic: (
    <>
      <circle r={12} />
      <path d="M 0 -30 V -20 M 0 20 V 30 M -30 0 H -20 M 20 0 H 30 M -21 -21 L -14 -14 M 14 14 L 21 21 M 21 -21 L 14 -14 M -14 14 L -21 21" />
    </>
  ),
  database: (
    <path d="M -26 -20 C -26 -32 26 -32 26 -20 C 26 -8 -26 -8 -26 -20 V 20 C -26 32 26 32 26 20 V -20 M -26 0 C -26 12 26 12 26 0" />
  ),
};

/** Component of a system: interface, API, logic or database. In an <svg>. */
export const StackNode: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly kind: StackKind;
  readonly name: string;
  /** What it is doing, in monospace. */
  readonly detail?: string;
  /** 0-1, turns the border red. */
  readonly active?: number;
  /** Icon above a small label instead of beside it. */
  readonly compact?: boolean;
}> = ({
  x,
  y,
  width,
  height,
  kind,
  name,
  detail,
  active = 0,
  compact = false,
}) => {
  const color = interpolateColors(
    active,
    [0, 1],
    [COLORS.stable, COLORS.brand],
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx={22}
        fill={COLORS.surface}
        stroke={color}
        strokeWidth={4}
      />
      <rect
        width={width}
        height={height}
        rx={22}
        fill={COLORS.brand}
        opacity={0.16 * active}
      />
      <g
        transform={
          compact
            ? `translate(${width / 2} ${height * 0.36}) scale(0.8)`
            : `translate(76 ${height / 2}) scale(1.25)`
        }
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[kind]}
      </g>
      <text
        x={compact ? width / 2 : 150}
        y={compact ? height - 22 : detail ? height / 2 - 8 : height / 2 + 16}
        textAnchor={compact ? "middle" : "start"}
        fontFamily={FONTS.sans}
        fontWeight={compact ? 700 : 800}
        fontSize={compact ? 32 : 46}
        fill={COLORS.text}
      >
        {name}
      </text>
      {detail ? (
        <text
          x={150}
          y={height / 2 + 42}
          fontFamily={FONTS.mono}
          fontWeight={500}
          fontSize={34}
          fill={COLORS.stable}
        >
          {detail}
        </text>
      ) : null}
    </g>
  );
};
