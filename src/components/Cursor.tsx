import { interpolate } from "remotion";
import { COLORS } from "../brand/theme";
import { clamp } from "./animation";
import type { Point } from "./geometry";
import { progress } from "./motion";

export type CursorStop = Point & {
  /** Second in which the cursor arrives. */
  readonly at: number;
  readonly click?: boolean;
};

const TRAVEL = 0.45;
const CLICK_DELAY = 0.08;

/** Second in which a stop is clicked. */
export const clickTime = (stop: CursorStop) => stop.at + CLICK_DELAY;

/** Pointer that visits each stop and clicks on it. Render inside an <svg>. */
export const Cursor: React.FC<{
  readonly stops: readonly CursorStop[];
  readonly time: number;
}> = ({ stops, time }) => {
  const position = stops.slice(1).reduce<Point>((from, stop) => {
    const t = progress(time, stop.at - TRAVEL, stop.at);
    return {
      x: from.x + (stop.x - from.x) * t,
      y: from.y + (stop.y - from.y) * t,
    };
  }, stops[0]);
  return (
    <g>
      {stops.map((stop) => {
        const ripple = interpolate(
          time,
          [clickTime(stop), clickTime(stop) + 0.35],
          [0, 1],
          clamp,
        );
        return stop.click && ripple > 0 && ripple < 1 ? (
          <circle
            key={stop.at}
            cx={stop.x}
            cy={stop.y}
            r={10 + 46 * ripple}
            fill="none"
            stroke={COLORS.text}
            strokeWidth={5}
            opacity={1 - ripple}
          />
        ) : null;
      })}
      <path
        transform={`translate(${position.x} ${position.y}) scale(1.5)`}
        d="M 0 0 V 34 L 9 26 L 15 39 L 21 36 L 15 24 H 27 Z"
        fill={COLORS.text}
        stroke={COLORS.background}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </g>
  );
};
