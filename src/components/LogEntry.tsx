import { COLORS, FONTS } from "../brand/theme";

export type Log = {
  readonly time: string;
  readonly level: "INFO" | "WARN" | "ERROR";
  readonly service: string;
  readonly message: string;
};

/** Distance between two entries. */
export const LOG_HEIGHT = 118;

/** Event of a log, in two lines. Render inside an <svg>. */
export const LogEntry: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly log: Log;
  /** 0 is hidden, 1 is complete. */
  readonly progress?: number;
  /** 0-1, emphasis of the entry. */
  readonly focus?: number;
}> = ({ x, y, width, log, progress = 1, focus = 0 }) => {
  const error = log.level === "ERROR";
  const color = log.level === "INFO" ? COLORS.stable : COLORS.warning;
  return (
    <g
      transform={`translate(${x} ${y + 16 * (1 - progress)})`}
      opacity={progress}
    >
      <rect
        width={width}
        height={LOG_HEIGHT - 8}
        rx={14}
        fill={COLORS.warning}
        fillOpacity={0.14}
        stroke={COLORS.warning}
        strokeWidth={4}
        opacity={focus}
      />
      <g fontFamily={FONTS.mono} fontSize={32}>
        <text x={18} y={42} fontWeight={500} fill={COLORS.stable}>
          {log.time}
        </text>
        <rect
          x={272}
          y={12}
          width={116}
          height={42}
          rx={10}
          fill={error ? color : "none"}
          stroke={color}
          strokeWidth={3}
        />
        <text
          x={330}
          y={44}
          textAnchor="middle"
          fontWeight={700}
          fill={error ? COLORS.background : color}
        >
          {log.level}
        </text>
        <text x={410} y={42} fontWeight={700} fill={COLORS.text}>
          {log.service}
        </text>
      </g>
      <text
        x={18}
        y={94}
        fontFamily={FONTS.sans}
        fontWeight={error ? 700 : 500}
        fontSize={40}
        fill={COLORS.text}
      >
        {log.message}
      </text>
    </g>
  );
};
