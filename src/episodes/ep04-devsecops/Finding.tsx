import { COLORS, FONTS } from "../../brand/theme";
import { AlertBadge } from "../../components/badges";

/** What a control found. Render inside an <svg>. */
export const Finding: React.FC<{
  readonly y: number;
  readonly title: string;
  readonly detail: string;
  /** 0-1. */
  readonly progress: number;
  /** 0-1, by default together with the title. */
  readonly detailProgress?: number;
}> = ({ y, title, detail, progress, detailProgress = progress }) => (
  <g
    transform={`translate(90 ${y + 24 * (1 - progress)})`}
    opacity={progress}
    fontFamily={FONTS.sans}
  >
    <rect
      width={900}
      height={150}
      rx={24}
      fill={COLORS.surface}
      stroke={COLORS.warning}
      strokeWidth={4}
    />
    <AlertBadge x={76} y={76} progress={progress * 1.2} />
    <text x={144} y={66} fontWeight={700} fontSize={42} fill={COLORS.text}>
      {title}
    </text>
    <text
      x={144}
      y={118}
      fontWeight={500}
      fontSize={36}
      fill={COLORS.stable}
      opacity={detailProgress}
    >
      {detail}
    </text>
  </g>
);
