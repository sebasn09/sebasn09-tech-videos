import { interpolateColors } from "remotion";
import { COLORS, FONTS } from "../brand/theme";

export const FLAG_TOGGLE = { width: 176, height: 84 } as const;

/** Switch of a feature flag. (x, y) is its center. Render inside an <svg>. */
export const FlagToggle: React.FC<{
  readonly x: number;
  readonly y: number;
  /** 0 is off, 1 is on. */
  readonly on: number;
  readonly scale?: number;
}> = ({ x, y, on, scale = 1 }) => {
  const { width, height } = FLAG_TOGGLE;
  const travel = width / 2 - height / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={height / 2}
        fill={interpolateColors(on, [0, 1], [COLORS.line, COLORS.brand])}
        stroke={interpolateColors(on, [0, 1], [COLORS.muted, COLORS.brand])}
        strokeWidth={4}
      />
      <text
        x={on > 0.5 ? -travel + 12 : travel - 14}
        y={13}
        textAnchor="middle"
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={35}
        fill={COLORS.text}
        opacity={Math.abs(on - 0.5) * 2}
      >
        {on > 0.5 ? "ON" : "OFF"}
      </text>
      <circle
        cx={travel * (on * 2 - 1)}
        r={height / 2 - 10}
        fill={COLORS.text}
      />
    </g>
  );
};
