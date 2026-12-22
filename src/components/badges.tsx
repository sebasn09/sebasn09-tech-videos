import { COLORS, FONTS } from "../brand/theme";

type BadgeProps = {
  readonly x: number;
  readonly y: number;
  /** 0 is hidden, 1 is complete. */
  readonly progress: number;
};

/** Health check passed. Render inside an <svg>. */
export const CheckBadge: React.FC<BadgeProps> = ({ x, y, progress }) =>
  progress > 0 ? (
    <g transform={`translate(${x} ${y})`}>
      <circle r={30 * Math.min(1, progress * 2)} fill={COLORS.text} />
      <path
        d="M -13 1 L -4 10 L 13 -9"
        fill="none"
        stroke={COLORS.background}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - Math.max(0, progress * 2 - 1)}
        opacity={progress > 0.5 ? 1 : 0}
      />
    </g>
  ) : null;

/** Something is failing. Render inside an <svg>. */
export const AlertBadge: React.FC<BadgeProps> = ({ x, y, progress }) =>
  progress > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${progress})`}>
      <path
        d="M 0 -30 L 32 26 H -32 Z"
        fill={COLORS.warning}
        stroke={COLORS.warning}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <text
        y={21}
        textAnchor="middle"
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={44}
        fill={COLORS.background}
      >
        !
      </text>
    </g>
  ) : null;
