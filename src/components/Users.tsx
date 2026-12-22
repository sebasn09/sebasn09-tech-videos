import { COLORS } from "../brand/theme";
import type { Point } from "./geometry";

export const Person: React.FC<{
  readonly x: number;
  readonly y?: number;
  readonly scale: number;
  readonly opacity?: number;
  readonly fill?: string;
}> = ({ x, y = 0, scale, opacity = 1, fill }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    opacity={opacity}
    fill={fill}
  >
    <circle cy={-26} r={17} />
    <path d="M -32 30 C -32 -12 32 -12 32 30 Z" />
  </g>
);

/** Group of users that generates the traffic. Render inside an <svg>. */
export const Users: React.FC<{ readonly center: Point }> = ({ center }) => (
  <g transform={`translate(${center.x} ${center.y})`} fill={COLORS.text}>
    <Person x={-66} scale={0.8} opacity={0.5} />
    <Person x={66} scale={0.8} opacity={0.5} />
    <Person x={0} scale={1} opacity={1} />
  </g>
);
