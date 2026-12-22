import { COLORS } from "../brand/theme";
import { linkPath, type Axis, type Point } from "./geometry";

/** `active` goes from 0 (cut, dashed) to 1 (open). Render inside an <svg>. */
export const Connection: React.FC<{
  readonly from: Point;
  readonly to: Point;
  readonly active?: number;
  readonly color?: string;
  readonly axis?: Axis;
}> = ({ from, to, active = 1, color = COLORS.muted, axis }) => {
  const d = linkPath(from, to, axis);
  return (
    <g fill="none" strokeWidth={4} strokeLinecap="round">
      <path
        d={d}
        stroke={COLORS.line}
        strokeDasharray="4 14"
        opacity={1 - active}
      />
      <path d={d} stroke={color} opacity={active * 0.55} />
    </g>
  );
};
