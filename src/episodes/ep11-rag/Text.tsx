import { COLORS, FONTS } from "../../brand/theme";

/** One line of text of a diagram. (x, y) is its baseline. Inside an <svg>. */
export const Text: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly weight?: 500 | 700 | 800;
  readonly mono?: boolean;
  readonly color?: string;
  readonly anchor?: "start" | "middle" | "end";
  readonly opacity?: number;
  readonly children: string;
}> = ({
  x,
  y,
  size = 40,
  weight = 700,
  mono = false,
  color = COLORS.text,
  anchor = "start",
  opacity = 1,
  children,
}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fontFamily={mono ? FONTS.mono : FONTS.sans}
    fontWeight={weight}
    fontSize={size}
    fill={color}
    opacity={opacity}
  >
    {children}
  </text>
);

/** Rounded box behind the content of a diagram. */
export const Box: React.FC<{
  readonly x?: number;
  readonly y?: number;
  readonly width: number;
  readonly height: number;
  readonly color?: string;
  readonly fill?: string;
  readonly dashed?: boolean;
  readonly opacity?: number;
}> = ({
  x = 0,
  y = 0,
  width,
  height,
  color = COLORS.stable,
  fill = COLORS.surface,
  dashed = false,
  opacity = 1,
}) => (
  <rect
    x={x}
    y={y}
    width={width}
    height={height}
    rx={26}
    fill={fill}
    stroke={color}
    strokeWidth={4}
    strokeDasharray={dashed ? "14 12" : undefined}
    opacity={opacity}
  />
);
