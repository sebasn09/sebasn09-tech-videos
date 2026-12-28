import { COLORS } from "../../brand/theme";
import { mix } from "../../components/motion";
import { CPU, SERVER_SIZE } from "./costs";

/** All the figures are about 136 x 108 px. Render them inside an <svg>. */
const stroke = {
  fill: "none",
  strokeWidth: 7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const HEIGHT = 108;

/** Three large servers with little CPU in use, or two medium ones. */
export const CpuBars: React.FC<{
  readonly fill: number;
  readonly rightsized?: number;
}> = ({ fill, rightsized = 0 }) => {
  const height = HEIGHT * mix(1, SERVER_SIZE.medium, rightsized);
  const used =
    (height * mix(CPU.oversized, CPU.rightsized, rightsized) * fill) / 100;
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={`translate(${i * 50} 0)`}
          opacity={i === 2 ? 1 - rightsized : 1}
        >
          <rect
            y={HEIGHT - height}
            width={36}
            height={height}
            rx={8}
            fill={COLORS.muted}
            opacity={0.45}
          />
          <rect
            y={HEIGHT - used}
            width={36}
            height={used}
            rx={8}
            fill={COLORS.text}
          />
        </g>
      ))}
    </g>
  );
};

/** Reads of the old copies: activity that stops. */
export const IdleLine: React.FC<{ readonly fill: number }> = ({ fill }) => (
  <path
    {...stroke}
    d="M 0 72 L 12 72 L 20 24 L 30 96 L 38 72 H 136"
    stroke={COLORS.text}
    pathLength={1}
    strokeDasharray="1 1"
    strokeDashoffset={1 - fill}
    opacity={fill > 0 ? 1 : 0}
  />
);

/** Needed transfers, and the repeated ones that a cache removes. */
export const Transfers: React.FC<{
  readonly fill: number;
  readonly cached?: number;
}> = ({ fill, cached = 0 }) => (
  <g {...stroke} opacity={fill}>
    <path d="M 0 30 H 130 m -16 -14 l 16 14 l -16 14" stroke={COLORS.text} />
    <path
      d="M 0 80 H 130 m -16 -14 l 16 14 l -16 14"
      stroke={COLORS.brand}
      strokeDasharray="14 12"
      opacity={1 - cached}
    />
  </g>
);

/** Capacity (steps) that follows the requests (curve). */
export const Autoscaling: React.FC<{ readonly fill: number }> = ({ fill }) => (
  <g {...stroke} opacity={fill > 0 ? 1 : 0}>
    {[
      {
        d: "M 0 92 C 30 92 36 36 68 36 S 106 92 136 92",
        color: COLORS.text,
      },
      { d: "M 0 66 H 34 V 12 H 102 V 66 H 136", color: COLORS.brand },
    ].map(({ d, color }) => (
      <path
        key={d}
        d={d}
        stroke={color}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - fill}
      />
    ))}
  </g>
);

/** Consumption that stays below its alert limit. */
export const Monitoring: React.FC<{ readonly fill: number }> = ({ fill }) => (
  <g {...stroke} opacity={fill > 0 ? 1 : 0}>
    <path
      d="M 0 24 H 136"
      stroke={COLORS.brand}
      strokeWidth={5}
      strokeDasharray="12 11"
    />
    <path
      d="M 0 84 L 26 70 L 50 82 L 76 54 L 104 66 L 136 50"
      stroke={COLORS.text}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - fill}
    />
  </g>
);
