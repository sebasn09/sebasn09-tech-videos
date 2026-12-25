import { COLORS, FONTS } from "../../brand/theme";

export type SignalKind = "metrics" | "logs" | "traces";

/** The three signals, always in the order of the narration. */
export const SIGNALS: readonly {
  readonly kind: SignalKind;
  readonly name: string;
}[] = [
  { kind: "metrics", name: "Métricas" },
  { kind: "logs", name: "Logs" },
  { kind: "traces", name: "Trazas" },
];

const ICONS: Record<SignalKind, React.ReactNode> = {
  metrics: <path d="M -36 -34 V 34 H 38 M -22 16 L -6 -2 L 8 8 L 34 -28" />,
  logs: (
    <path d="M -36 -26 H -30 M -14 -26 H 36 M -36 0 H -30 M -14 0 H 22 M -36 26 H -30 M -14 26 H 30" />
  ),
  traces: <path d="M -36 -26 H 36 M -18 0 H 28 M 0 26 H 20" strokeWidth={14} />,
};

/** Identifier of a signal in every scene. Render inside an <svg>. */
export const SignalIcon: React.FC<{
  readonly kind: SignalKind;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly color?: string;
}> = ({ kind, x, y, scale = 1, color = COLORS.brand }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill="none"
    stroke={color}
    strokeWidth={8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICONS[kind]}
  </g>
);

/** Card with the icon of a signal above its name. */
export const SignalCard: React.FC<{
  readonly kind: SignalKind;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly progress: number;
  readonly height?: number;
  readonly children?: React.ReactNode;
}> = ({ kind, name, x, y, progress, height = 230, children }) => (
  <g
    transform={`translate(${x} ${y + 30 * (1 - progress)})`}
    opacity={progress}
  >
    <rect
      width={SIGNAL_CARD.width}
      height={height}
      rx={22}
      fill={COLORS.surface}
      stroke={COLORS.stable}
      strokeWidth={4}
    />
    <SignalIcon kind={kind} x={SIGNAL_CARD.width / 2} y={78} scale={1.1} />
    <text
      x={SIGNAL_CARD.width / 2}
      y={180}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={48}
      fill={COLORS.text}
    >
      {name}
    </text>
    {children}
  </g>
);
export const SIGNAL_CARD = { width: 290, step: 320, left: 75 } as const;
