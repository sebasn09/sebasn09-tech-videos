import { COLORS } from "../brand/theme";

/** Amounts side by side on the same scale. Render inside an <svg>. */
export const StackedBar: React.FC<{
  readonly x: number;
  readonly y: number;
  /** Width of the whole track, which stands for `max`. */
  readonly width: number;
  readonly height: number;
  readonly max: number;
  readonly parts: readonly {
    readonly id: string;
    readonly value: number;
    readonly color: string;
    readonly opacity?: number;
  }[];
}> = ({ x, y, width, height, max, parts }) => {
  const scale = width / max;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx={10}
        fill={COLORS.line}
        opacity={0.5}
      />
      {parts.map(({ id, value, color, opacity = 1 }, i) => {
        const start = parts
          .slice(0, i)
          .reduce((sum, part) => sum + part.value, 0);
        return value > 0 ? (
          <rect
            key={id}
            x={start * scale}
            width={Math.max(0, value * scale - 5)}
            height={height}
            rx={8}
            fill={color}
            opacity={opacity}
          />
        ) : null;
      })}
    </g>
  );
};
