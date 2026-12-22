import { useId } from "react";
import { COLORS } from "../brand/theme";
import { mix } from "./motion";

const TRAIL = 90;

/**
 * Line that inspects an area, from top to bottom or from left to right.
 * Hidden while `progress` is 0 or 1. Render inside an <svg>.
 */
export const ScanLine: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly progress: number;
  readonly direction?: "down" | "right";
}> = ({ x, y, width, height, progress, direction = "down" }) => {
  const id = useId();
  if (progress <= 0 || progress >= 1) {
    return null;
  }
  const down = direction === "down";
  const at = mix(0, down ? height : width, progress);
  const trail = Math.min(TRAIL, at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <linearGradient id={id} x2={down ? 0 : 1} y2={down ? 1 : 0}>
        <stop offset="0" stopColor={COLORS.brand} stopOpacity={0} />
        <stop offset="1" stopColor={COLORS.brand} stopOpacity={0.35} />
      </linearGradient>
      {down ? (
        <>
          <rect
            y={at - trail}
            width={width}
            height={trail}
            fill={`url(#${id})`}
          />
          <rect
            x={-14}
            y={at - 3}
            width={width + 28}
            height={6}
            rx={3}
            fill={COLORS.brand}
          />
        </>
      ) : (
        <>
          <rect
            x={at - trail}
            width={trail}
            height={height}
            fill={`url(#${id})`}
          />
          <rect
            x={at - 3}
            y={-14}
            width={6}
            height={height + 28}
            rx={3}
            fill={COLORS.brand}
          />
        </>
      )}
    </g>
  );
};
