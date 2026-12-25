import { useId } from "react";
import { COLORS, FONTS } from "../brand/theme";

const SAMPLES = 160;

/**
 * Metric over time with an alert threshold. The part above the threshold is
 * drawn in amber. Without a threshold, all of it uses `limitColor`. Render inside an <svg>.
 */
export const MetricChart: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly label: string;
  /** Metric value (0-1) at a given second. */
  readonly value: (time: number) => number;
  readonly threshold?: number;
  /** Seconds covered by the horizontal axis. */
  readonly range: readonly [number, number];
  readonly now: number;
  /** Color of the threshold and what exceeds it. Amber means a failure. */
  readonly limitColor?: string;
}> = ({
  x,
  y,
  width,
  height,
  label,
  value,
  threshold,
  range,
  now,
  limitColor = COLORS.warning,
}) => {
  const clipId = useId();
  const [start, end] = range;
  const toX = (time: number) => ((time - start) / (end - start)) * width;
  const toY = (v: number) => height * (1 - v);
  const limit = toY(threshold ?? 0);
  const last = Math.min(Math.max(now, start), end);
  const points = new Array(SAMPLES + 1)
    .fill(0)
    .map((_, i) => start + ((last - start) * i) / SAMPLES)
    .map((time) => `${toX(time).toFixed(2)},${toY(value(time)).toFixed(2)}`)
    .join(" ");
  const failing = value(last) > (threshold ?? 0);

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx={20}
        fill={COLORS.surface}
        stroke={COLORS.line}
        strokeWidth={3}
      />
      <text
        x={24}
        y={48}
        fontFamily={FONTS.sans}
        fontWeight={700}
        fontSize={34}
        fill={COLORS.text}
      >
        {label}
      </text>
      {threshold === undefined ? null : (
        <path
          d={`M 0 ${limit} H ${width}`}
          stroke={limitColor}
          strokeWidth={3}
          strokeDasharray="12 12"
          opacity={0.7}
        />
      )}
      <clipPath id={`${clipId}-ok`}>
        <rect y={limit} width={width} height={height - limit} />
      </clipPath>
      <clipPath id={`${clipId}-bad`}>
        <rect width={width} height={limit} />
      </clipPath>
      <g fill="none" strokeWidth={7} strokeLinejoin="round">
        <polyline
          points={points}
          stroke={COLORS.text}
          clipPath={`url(#${clipId}-ok)`}
        />
        <polyline
          points={points}
          stroke={limitColor}
          clipPath={`url(#${clipId}-bad)`}
        />
      </g>
      <circle
        cx={toX(last)}
        cy={toY(value(last))}
        r={11}
        fill={failing ? limitColor : COLORS.text}
      />
    </g>
  );
};
