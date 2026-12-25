import { COLORS, FONTS } from "../../brand/theme";
import { MetricChart } from "../../components/MetricChart";
import { MINUTES, plot, type Metric } from "./telemetry";

/** Chart of a metric with its current value. Render inside an <svg>. */
export const MetricPanel: React.FC<{
  readonly metric: Metric;
  readonly y: number;
  readonly height: number;
  /** Last minute shown. */
  readonly minute: number;
  /** Right end of the current value. */
  readonly valueX?: number;
}> = ({ metric, y, height, minute, valueX = 981 }) => {
  const value = metric.at(minute);
  return (
    <g>
      <MetricChart
        x={75}
        y={y}
        width={930}
        height={height}
        label={metric.name}
        value={(m) => plot(metric, metric.at(m))}
        threshold={plot(metric, metric.limit)}
        range={MINUTES}
        now={minute}
      />
      <text
        x={99}
        y={y + 92}
        fontFamily={FONTS.sans}
        fontWeight={500}
        fontSize={32}
        fill={COLORS.stable}
      >
        {`Normal: ${metric.format(metric.normal)}`}
      </text>
      <text
        x={valueX}
        y={y + 62}
        textAnchor="end"
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={56}
        fill={value > metric.limit ? COLORS.warning : COLORS.text}
      >
        {metric.format(value)}
      </text>
    </g>
  );
};
