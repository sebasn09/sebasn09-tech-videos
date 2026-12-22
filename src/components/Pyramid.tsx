import { interpolateColors } from "remotion";
import { COLORS, FONTS } from "../brand/theme";

export const PYRAMID = { width: 780, height: 560 } as const;

/** Levels from the base (0) to the top (2). */
export const LEVELS = [
  { name: "Unitarias", top: 370, bottom: 560, textY: 485 },
  { name: "Integración", top: 184, bottom: 356, textY: 291 },
  { name: "E2E", top: 0, bottom: 170, textY: 146 },
] as const;

export type Triple = readonly [number, number, number];

const halfWidth = (y: number) => (y / PYRAMID.height) * (PYRAMID.width / 2);

const levelPath = (level: number) => {
  const { top, bottom } = LEVELS[level];
  const center = PYRAMID.width / 2;
  const a = halfWidth(top);
  const b = halfWidth(bottom);
  return `M ${center - a} ${top} H ${center + a} L ${center + b} ${bottom} H ${center - b} Z`;
};

/**
 * Testing pyramid. The size of the levels is only a guide, so it never shows
 * percentages. (x, y) is the top-left corner. Render inside an <svg>.
 */
export const Pyramid: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  /** Fill of each level, from 0 (neutral) to 1 (brand red). */
  readonly highlight?: Triple;
  /** Entrance of each level, 0-1. It drops into place. */
  readonly built?: Triple;
  readonly labels?: number;
  readonly opacity?: number;
}> = ({
  x,
  y,
  scale = 1,
  highlight = [0, 0, 0],
  built = [1, 1, 1],
  labels = 1,
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    {LEVELS.map((level, i) => (
      <g
        key={level.name}
        opacity={built[i]}
        transform={`translate(0 ${(1 - built[i]) * -90})`}
      >
        <path
          d={levelPath(i)}
          fill={interpolateColors(
            highlight[i],
            [0, 1],
            ["#26262D", COLORS.brand],
          )}
          stroke={interpolateColors(
            highlight[i],
            [0, 1],
            [COLORS.muted, COLORS.brand],
          )}
          strokeWidth={Math.min(4 / scale, 14)}
          strokeLinejoin="round"
        />
        <text
          x={PYRAMID.width / 2}
          y={level.textY}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={800}
          fontSize={i === 2 ? 48 : 58}
          letterSpacing={-1}
          fill={COLORS.text}
          opacity={labels}
        >
          {level.name}
        </text>
      </g>
    ))}
  </g>
);
