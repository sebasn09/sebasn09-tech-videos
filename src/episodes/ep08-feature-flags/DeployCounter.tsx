import { COLORS, FONTS } from "../../brand/theme";

/** Reminder that nothing was deployed. Render inside an <svg>. */
export const DeployCounter: React.FC<{
  readonly y: number;
  readonly progress: number;
}> = ({ y, progress }) => (
  <g transform={`translate(270 ${y + 20 * (1 - progress)})`} opacity={progress}>
    <rect width={540} height={80} rx={40} fill={COLORS.text} />
    <text
      x={270}
      y={54}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={41}
      fill={COLORS.background}
    >
      Nuevos despliegues: 0
    </text>
  </g>
);
