import { COLORS, FONTS } from "../../brand/theme";

/** Short name of a control and what it stands for. Render inside an <svg>. */
export const ControlTag: React.FC<{
  readonly name: string;
  readonly nameWidth: number;
  readonly detail: string;
  readonly detailWidth: number;
  /** 0-1. */
  readonly progress: number;
}> = ({ name, nameWidth, detail, detailWidth, progress }) => {
  const left = 540 - (nameWidth + 28 + detailWidth) / 2;
  return (
    <g
      transform={`translate(${left} ${450 + 24 * (1 - progress)})`}
      opacity={progress}
    >
      <rect width={nameWidth} height={76} rx={18} fill={COLORS.brand} />
      <text
        x={nameWidth / 2}
        y={55}
        textAnchor="middle"
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={48}
        fill={COLORS.text}
      >
        {name}
      </text>
      <text
        x={nameWidth + 28}
        y={51}
        fontFamily={FONTS.sans}
        fontWeight={500}
        fontSize={36}
        fill={COLORS.stable}
      >
        {detail}
      </text>
    </g>
  );
};
