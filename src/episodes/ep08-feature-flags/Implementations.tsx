import { interpolateColors, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../brand/theme";
import { CheckBadge } from "../../components/badges";
import { Connection } from "../../components/Connection";
import { TrafficFlow, type Packet } from "../../components/TrafficFlow";
import {
  CUSTOMERS,
  evaluate,
  VARIANTS,
  type Rules,
  type Variant,
} from "./flag";

const CARD = { width: 450, height: 236 } as const;
const LEFT: Record<Variant, number> = { current: 75, new: 555 };
const centerOf = (variant: Variant) => LEFT[variant] + CARD.width / 2;

/** One of the two payments, both already deployed. Render inside an <svg>. */
const Implementation: React.FC<{
  readonly variant: Variant;
  readonly y: number;
  /** 0-1, whether it receives requests. */
  readonly active: number;
  readonly shown: number;
}> = ({ variant, y, active, shown }) => {
  const { name, color } = VARIANTS[variant];
  return (
    <g
      transform={`translate(${LEFT[variant]} ${y + 30 * (1 - shown)})`}
      opacity={shown}
    >
      <rect
        {...CARD}
        rx={26}
        fill={COLORS.surface}
        stroke={interpolateColors(active, [0, 1], [COLORS.line, color])}
        strokeWidth={5}
      />
      <rect {...CARD} rx={26} fill={color} opacity={0.1 * active} />
      <text
        x={34}
        y={68}
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={50}
        fill={COLORS.text}
      >
        {name}
      </text>
      <g transform="translate(58 122) scale(0.75)">
        <CheckBadge x={0} y={0} progress={shown} />
      </g>
      <text
        x={98}
        y={136}
        fontFamily={FONTS.sans}
        fontWeight={700}
        fontSize={38}
        fill={COLORS.stable}
      >
        Desplegado
      </text>
      <circle
        cx={58}
        cy={186}
        r={13}
        fill={active > 0.5 ? color : "none"}
        stroke={active > 0.5 ? color : COLORS.muted}
        strokeWidth={5}
      />
      <text
        x={98}
        y={199}
        fontFamily={FONTS.sans}
        fontWeight={700}
        fontSize={38}
        fill={active > 0.5 ? COLORS.text : COLORS.muted}
      >
        {active > 0.5 ? "Recibe pagos" : "Sin tráfico"}
      </text>
    </g>
  );
};

const PACKET_EVERY = 0.16;
const TRAVEL = 0.5;

/** Sends each request where the flag says, from `from` down to the payments. */
export const Implementations: React.FC<{
  readonly time: number;
  readonly from: number;
  readonly y: number;
  readonly rulesAt: (time: number) => Rules;
  /** Share of each payment, eased, only for the colors. */
  readonly newActive: number;
  readonly shown?: Record<Variant, number>;
  /** Second of the first request. */
  readonly start?: number;
}> = ({
  time,
  from,
  y,
  rulesAt,
  newActive,
  shown = { current: 1, new: 1 },
  start = 0,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const active: Record<Variant, number> = {
    current: 1 - newActive,
    new: newActive,
  };
  const link = (variant: Variant) => ({
    from: { x: 540 + (variant === "new" ? 60 : -60), y: from },
    to: { x: centerOf(variant), y },
  });
  const packets: Packet[] = [];
  for (let k = 0; start + k * PACKET_EVERY < durationInFrames / fps; k++) {
    const at = start + k * PACKET_EVERY;
    const variant = evaluate(
      CUSTOMERS[(k * 3) % CUSTOMERS.length],
      rulesAt(at),
    );
    packets.push({
      ...link(variant),
      id: `${k}`,
      start: at * fps,
      duration: TRAVEL * fps,
      color: VARIANTS[variant].color,
    });
  }
  return (
    <g>
      {(["current", "new"] as const).map((variant) => (
        <g key={variant}>
          <g opacity={shown[variant]}>
            <Connection
              {...link(variant)}
              active={active[variant]}
              color={VARIANTS[variant].color}
            />
          </g>
          <Implementation
            variant={variant}
            y={y}
            active={active[variant]}
            shown={shown[variant]}
          />
        </g>
      ))}
      {time >= start ? <TrafficFlow packets={packets} /> : null}
    </g>
  );
};
