import { COLORS, FONTS } from "../../brand/theme";

/** Short explanation below a diagram. Render inside an <svg>. */
export const Note: React.FC<{
  readonly y?: number;
  readonly opacity: number;
  readonly fontSize?: number;
  /** Secondary information, in grey. */
  readonly quiet?: boolean;
  readonly children: string;
}> = ({ y = 1240, opacity, fontSize = 40, quiet = false, children }) => (
  <text
    x={540}
    y={y}
    textAnchor="middle"
    fontFamily={FONTS.sans}
    fontWeight={quiet ? 500 : 700}
    fontSize={fontSize}
    fill={quiet ? COLORS.stable : COLORS.text}
    opacity={opacity}
  >
    {children}
  </text>
);
