import { interpolateColors } from "remotion";
import { COLORS, FONTS } from "../../brand/theme";
import { FLAG_TOGGLE, FlagToggle } from "../../components/FlagToggle";
import { FLAG } from "./flag";

export const FLAG_CARD = { x: 160, width: 760, height: 136 } as const;
/** Center of the switch inside the card. */
export const TOGGLE = {
  x: FLAG_CARD.x + FLAG_CARD.width - FLAG_TOGGLE.width / 2 - 32,
  y: FLAG_CARD.height / 2,
} as const;

/** The flag with its state, the same in every scene. Inside an <svg>. */
export const FlagCard: React.FC<{
  readonly y: number;
  readonly on: number;
  /** Rule that applies now. */
  readonly detail: string;
  /** 0-1, points out a change. */
  readonly pulse?: number;
}> = ({ y, on, detail, pulse = 0 }) => (
  <g transform={`translate(0 ${y})`}>
    <rect
      {...FLAG_CARD}
      rx={28}
      fill={COLORS.surface}
      stroke={interpolateColors(on, [0, 1], [COLORS.muted, COLORS.brand])}
      strokeWidth={4 + 8 * pulse}
    />
    <text
      x={FLAG_CARD.x + 36}
      y={62}
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={48}
      fill={COLORS.text}
    >
      {FLAG}
    </text>
    <text
      x={FLAG_CARD.x + 36}
      y={109}
      fontFamily={FONTS.sans}
      fontWeight={500}
      fontSize={35}
      fill={COLORS.stable}
    >
      {detail}
    </text>
    <FlagToggle {...TOGGLE} on={on} />
  </g>
);
