import { COLORS } from "../../brand/theme";
import { PIXELS, toPixels, type Digit } from "./digits";

/** Image with a handwritten digit. Render inside an <svg>. */
export const DigitImage: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly digit: Digit;
  /** 0-1, part of the digit already written. */
  readonly drawn?: number;
  /** 0-1, part of the image turned into pixels, from top to bottom. */
  readonly pixelated?: number;
  readonly color?: string;
}> = ({ x, y, size, digit, drawn = 1, pixelated = 0, color = COLORS.line }) => {
  const cell = size / PIXELS;
  const rows = Math.floor(pixelated * PIXELS + 1e-6);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={size}
        height={size}
        fill={COLORS.surface}
        stroke={color}
        strokeWidth={4}
      />
      {digit.map((points, i) => {
        const progress = Math.min(1, Math.max(0, drawn * digit.length - i));
        return progress > 0 ? (
          <polyline
            key={i}
            points={points
              .map(
                (p) => `${(p.x * size).toFixed(2)},${(p.y * size).toFixed(2)}`,
              )
              .join(" ")}
            fill="none"
            stroke={COLORS.text}
            strokeWidth={size * 0.085}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 2"
            strokeDashoffset={1 - progress}
          />
        ) : null;
      })}
      {rows > 0
        ? toPixels(digit)
            .slice(0, rows)
            .flatMap((values, row) =>
              values.map((value, column) => (
                <g
                  key={`${row}-${column}`}
                  transform={`translate(${column * cell} ${row * cell})`}
                >
                  <rect width={cell} height={cell} fill={COLORS.surface} />
                  <rect
                    width={cell}
                    height={cell}
                    fill={COLORS.text}
                    fillOpacity={value}
                    stroke={COLORS.line}
                    strokeWidth={2}
                  />
                </g>
              )),
            )
        : null}
    </g>
  );
};
