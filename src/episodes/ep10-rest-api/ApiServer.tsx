import { COLORS, FONTS } from "../../brand/theme";

export const API_SERVER = { x: 75, width: 930, height: 104 } as const;

/** The server that answers the requests, as a flat rack. Inside an <svg>. */
export const ApiServer: React.FC<{
  readonly y: number;
  readonly time: number;
  /** 0-1 while it processes a request. */
  readonly busy: number;
  readonly detail?: string;
}> = ({ y, time, busy, detail = "API de órdenes" }) => (
  <g transform={`translate(${API_SERVER.x} ${y})`}>
    <rect
      width={API_SERVER.width}
      height={API_SERVER.height}
      rx={24}
      fill={COLORS.surface}
      stroke={COLORS.stable}
      strokeWidth={4}
    />
    <rect
      width={API_SERVER.width}
      height={API_SERVER.height}
      rx={24}
      fill={COLORS.brand}
      fillOpacity={0.16}
      stroke={COLORS.brand}
      strokeWidth={5}
      opacity={busy}
    />
    {[0, 1, 2].map((i) => (
      <circle
        key={i}
        cx={48 + i * 38}
        cy={API_SERVER.height / 2}
        r={11}
        fill={busy > 0.3 ? COLORS.brand : COLORS.muted}
        opacity={
          busy > 0.3 ? 0.45 + 0.55 * Math.abs(Math.sin(time * 7 - i)) : 0.7
        }
      />
    ))}
    <text
      x={176}
      y={67}
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={44}
      fill={COLORS.text}
    >
      Servidor
    </text>
    <text
      x={API_SERVER.width - 36}
      y={65}
      textAnchor="end"
      fontFamily={FONTS.sans}
      fontWeight={500}
      fontSize={38}
      fill={COLORS.stable}
    >
      {detail}
    </text>
  </g>
);
