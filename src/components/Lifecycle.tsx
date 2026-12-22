import { COLORS, FONTS } from "../brand/theme";
import { mix, progress } from "./motion";
import { Shield } from "./Shield";

const X = 90;
const CARD_WIDTH = 260;
const GAP = 60;

const STAGES = [
  {
    name: "Planificar",
    icon: "M -26 -20 H -20 M -6 -20 H 28 M -26 0 H -20 M -6 0 H 28 M -26 20 H -20 M -6 20 H 28",
  },
  {
    name: "Código",
    icon: "M -12 -22 L -32 0 L -12 22 M 12 -22 L 32 0 L 12 22",
  },
  {
    name: "Build",
    icon: "M 0 -28 L 28 -14 V 16 L 0 30 L -28 16 V -14 Z M -28 -14 L 0 0 L 28 -14 M 0 0 V 30",
  },
  {
    name: "Pruebas",
    icon: "M -28 -24 H 28 V 26 H -28 Z M -14 0 L -3 11 L 15 -9",
  },
  {
    name: "Despliegue",
    icon: "M 0 14 V -28 M -16 -12 L 0 -28 L 16 -12 M -28 26 H 28",
  },
  { name: "Operación", icon: "M -34 2 H -16 L -6 -24 L 8 24 L 16 2 H 34" },
];

/** Security joins a stage: `progress` moves its shield from `origin`. */
export type StageShields = readonly number[];

/**
 * Development cycle: planning, code and build above; tests, deployment and
 * operation below, from right to left, and back to the start. In an <svg>.
 */
export const Lifecycle: React.FC<{
  readonly y: number;
  readonly cardHeight: number;
  readonly rowGap: number;
  /** 0-1, the stages appear in order. */
  readonly drawn: number;
  /** 0-1 for each stage. */
  readonly shields: StageShields;
  /** Where the shields come from. By default, they grow in place. */
  readonly origin?: { readonly x: number; readonly y: number };
  /** Cards with an icon above the name. */
  readonly icons?: boolean;
}> = ({ y, cardHeight, rowGap, drawn, shields, origin, icons = false }) => {
  const cards = STAGES.map((stage, i) => ({
    ...stage,
    x: X + (i < 3 ? i : 5 - i) * (CARD_WIDTH + GAP),
    y: y + (i < 3 ? 0 : cardHeight + rowGap),
  }));
  const middle = cardHeight / 2;
  const down = cardHeight + 10;
  const right = X + 2 * (CARD_WIDTH + GAP) + CARD_WIDTH / 2;
  const left = X + CARD_WIDTH / 2;
  const links = [
    ...[0, 1].map((i) => ({
      d: `M ${cards[i].x + CARD_WIDTH + 10} ${y + middle} h ${GAP - 22} m -12 -11 l 12 11 l -12 11`,
      after: i,
    })),
    {
      d: `M ${right} ${y + down} v ${rowGap - 22} m -11 -12 l 11 12 l 11 -12`,
      after: 2,
    },
    ...[3, 4].map((i) => ({
      d: `M ${cards[i].x - 10} ${cards[i].y + middle} h ${22 - GAP} m 12 -11 l -12 11 l 12 11`,
      after: i,
    })),
    {
      d: `M ${left} ${cards[5].y - 10} v ${22 - rowGap} m -11 12 l 11 -12 l 11 12`,
      after: 5,
    },
  ];
  const shown = (i: number) => progress(drawn * 6, i, i + 1);
  return (
    <g>
      {links.map(({ d, after }) => (
        <path
          key={after}
          d={d}
          fill="none"
          stroke={COLORS.muted}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={shown(after)}
        />
      ))}
      {cards.map((card, i) => (
        <g
          key={card.name}
          transform={`translate(${card.x} ${card.y})`}
          opacity={shown(i)}
        >
          <rect
            width={CARD_WIDTH}
            height={cardHeight}
            rx={20}
            fill={COLORS.surface}
            stroke={shields[i] > 0.9 ? COLORS.brand : COLORS.stable}
            strokeWidth={4}
          />
          {icons ? (
            <path
              transform={`translate(${CARD_WIDTH / 2} ${middle - 24})`}
              d={card.icon}
              fill="none"
              stroke={COLORS.text}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
          <text
            x={CARD_WIDTH / 2}
            y={icons ? cardHeight - 28 : middle + 14}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={40}
            fill={COLORS.text}
          >
            {card.name}
          </text>
        </g>
      ))}
      {cards.map((card, i) => {
        const t = shields[i];
        const end = { x: card.x + CARD_WIDTH - 14, y: card.y + 6 };
        const start = origin ?? end;
        return (
          <Shield
            key={card.name}
            x={mix(start.x, end.x, t)}
            y={mix(start.y, end.y, t)}
            scale={0.68}
            progress={origin ? Math.min(1, t * 4) : t}
          />
        );
      })}
    </g>
  );
};
