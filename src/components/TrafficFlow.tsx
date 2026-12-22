import { useCurrentFrame } from "remotion";
import { pointOnLink, type Axis, type Point } from "./geometry";

export type Packet = {
  readonly id: string;
  readonly from: Point;
  readonly to: Point;
  /** Frame in which the packet leaves `from`. */
  readonly start: number;
  readonly duration: number;
  readonly color: string;
  readonly axis?: Axis;
};

const TRAIL = [0, 0.05, 0.1, 0.15];

/** Draws the packets in flight at the current frame. Render inside an <svg>. */
export const TrafficFlow: React.FC<{ readonly packets: Packet[] }> = ({
  packets,
}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {packets.map(({ id, from, to, start, duration, color, axis }) => {
        const t = (frame - start) / duration;
        if (t < 0 || t >= 1) {
          return null;
        }
        return (
          <g key={id} fill={color}>
            {TRAIL.map((lag, i) => {
              if (t < lag) {
                return null;
              }
              const { x, y } = pointOnLink(from, to, t - lag, axis);
              return (
                <circle
                  key={lag}
                  cx={x}
                  cy={y}
                  r={9 - i * 1.8}
                  opacity={1 - i * 0.27}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};
