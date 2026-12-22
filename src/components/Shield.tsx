import { COLORS } from "../brand/theme";

/** Security control. `progress` 0 is hidden, 1 is complete. In an <svg>. */
export const Shield: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly progress?: number;
}> = ({ x, y, scale = 1, progress = 1 }) =>
  progress > 0 ? (
    <g
      transform={`translate(${x} ${y}) scale(${scale * progress})`}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M 0 -40 L 34 -27 V 2 C 34 24 18 36 0 44 C -18 36 -34 24 -34 2 V -27 Z"
        fill={COLORS.brand}
        stroke={COLORS.text}
        strokeWidth={5}
      />
      <path
        d="M -14 2 L -4 12 L 15 -11"
        fill="none"
        stroke={COLORS.text}
        strokeWidth={8}
      />
    </g>
  ) : null;
