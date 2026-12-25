import { COLORS, FONTS } from "../brand/theme";

/** Work of one service in a distributed trace, in milliseconds. */
export type Span = {
  readonly name: string;
  readonly start: number;
  readonly duration: number;
  readonly failed?: boolean;
};

/** Spans of a trace over the same time axis. Render inside an <svg>. */
export const TraceWaterfall: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly spans: readonly Span[];
  /** Milliseconds of the trace already shown. */
  readonly elapsed: number;
  readonly labelWidth?: number;
  readonly rowHeight?: number;
  readonly fontSize?: number;
  /** Row to point out, and how much (0-1). */
  readonly focus?: { readonly index: number; readonly progress: number };
}> = ({
  x,
  y,
  width,
  spans,
  elapsed,
  labelWidth = 250,
  rowHeight = 96,
  fontSize = 36,
  focus,
}) => {
  const total = Math.max(...spans.map((s) => s.start + s.duration));
  const scale = (width - labelWidth) / total;
  const bar = rowHeight * 0.68;
  return (
    <g transform={`translate(${x} ${y})`}>
      {spans.map(({ name, start, duration, failed = false }, i) => {
        const shown = Math.min(duration, elapsed - start);
        const baseline = rowHeight / 2 + fontSize * 0.36;
        const left = labelWidth + start * scale;
        const done = elapsed >= start + duration;
        return (
          <g key={name} transform={`translate(0 ${i * rowHeight})`}>
            {focus?.index === i ? (
              <rect
                x={-14}
                y={2}
                width={width + 28}
                height={rowHeight - 4}
                rx={14}
                fill={COLORS.brand}
                fillOpacity={0.22}
                stroke={COLORS.brand}
                strokeWidth={5}
                opacity={focus.progress}
              />
            ) : null}
            <text
              y={baseline}
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={fontSize}
              fill={COLORS.text}
            >
              {name}
            </text>
            {shown > 0 ? (
              <rect
                x={left}
                y={(rowHeight - bar) / 2}
                width={shown * scale}
                height={bar}
                rx={10}
                fill={failed && done ? COLORS.warning : COLORS.line}
                stroke={failed && done ? COLORS.warning : COLORS.stable}
                strokeWidth={3}
              />
            ) : null}
            {done ? (
              <text
                x={left + 18}
                y={baseline}
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={fontSize * 0.94}
                fill={failed ? COLORS.background : COLORS.text}
              >
                {`${duration} ms${failed ? " · timeout" : ""}`}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};
