import { interpolate } from "remotion";
import { COLORS } from "../brand/theme";
import { clamp, useSeconds } from "./animation";

const SPEED = 300;
const BEAT = 0.9;
const STEP = 3;

const beat = (time: number, amplitude: number) => {
  const phase = (((time % BEAT) + BEAT) % BEAT) / BEAT;
  return interpolate(
    phase,
    [0.3, 0.35, 0.42, 0.49, 0.54],
    [0, 0.2 * amplitude, -amplitude, 0.55 * amplitude, 0],
    clamp,
  );
};

/** Pulse of the service. It goes flat and amber while the service is down. */
export const ServiceLine: React.FC<{
  readonly y: number;
  readonly amplitude?: number;
  /** Second in which the service goes down. */
  readonly downAt?: number;
}> = ({ y, amplitude = 80, downAt = Infinity }) => {
  const now = useSeconds();
  const left = 90;
  const right = 960;
  const up: string[] = [];
  const down: string[] = [];
  for (let x = left; x <= right; x += STEP) {
    const time = now - (right - x) / SPEED;
    if (time < downAt) {
      up.push(`${x},${(y + beat(time, amplitude)).toFixed(2)}`);
    } else {
      down.push(`${x},${y}`);
    }
  }
  const isDown = now >= downAt;
  return (
    <g fill="none" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <polyline points={up.join(" ")} stroke={COLORS.text} />
      <polyline
        points={down.join(" ")}
        stroke={COLORS.warning}
        strokeDasharray="2 18"
      />
      <circle
        cx={right}
        cy={isDown ? y : y + beat(now, amplitude)}
        r={13}
        fill={isDown ? COLORS.warning : COLORS.text}
      />
    </g>
  );
};
