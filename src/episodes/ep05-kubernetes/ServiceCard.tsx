import { COLORS, FONTS } from "../../brand/theme";

export const SERVICE = { x: 330, width: 420, height: 100 } as const;

/** Stable access point, outside of the nodes. Render inside an <svg>. */
export const ServiceCard: React.FC<{
  readonly y: number;
  readonly progress: number;
  /** 0-1, emphasis of the border. */
  readonly active?: number;
}> = ({ y, progress, active = 0 }) => (
  <g transform={`translate(${SERVICE.x} ${y})`} opacity={progress}>
    <rect
      width={SERVICE.width}
      height={SERVICE.height}
      rx={50}
      fill={COLORS.surface}
      stroke={COLORS.brand}
      strokeWidth={5 + 3 * active}
    />
    <g
      transform="translate(66 50)"
      fill="none"
      stroke={COLORS.text}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M -26 0 H -6 M -6 0 L 20 -22 M -6 0 H 24 M -6 0 L 20 22" />
    </g>
    <text
      x={116}
      y={45}
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={40}
      fill={COLORS.text}
    >
      Service
    </text>
    <text
      x={116}
      y={82}
      fontFamily={FONTS.mono}
      fontWeight={500}
      fontSize={32}
      fill={COLORS.stable}
    >
      tienda:80
    </text>
  </g>
);
