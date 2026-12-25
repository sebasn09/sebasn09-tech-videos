import { COLORS, FONTS } from "../../brand/theme";
import { TRACE_ID } from "./telemetry";

export const TRACE_TAG = { width: 330, height: 52 } as const;

/** The ID shared by the logs and the trace. Render inside an <svg>. */
export const TraceTag: React.FC<{
  readonly x: number;
  readonly y: number;
  /** 0-1, emphasis of the tag. */
  readonly active?: number;
}> = ({ x, y, active = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      {...TRACE_TAG}
      rx={26}
      fill={COLORS.background}
      stroke={COLORS.brand}
      strokeWidth={4}
    />
    <rect {...TRACE_TAG} rx={26} fill={COLORS.brand} opacity={active} />
    <text
      x={TRACE_TAG.width / 2}
      y={37}
      textAnchor="middle"
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={31}
      fill={COLORS.text}
    >
      {`trace_id=${TRACE_ID}`}
    </text>
  </g>
);
