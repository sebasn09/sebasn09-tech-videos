import { COLORS } from "../brand/theme";
import type { Point } from "./geometry";

export const LOAD_BALANCER_RADIUS = 58;

/** Router that splits the traffic. Render inside an <svg>. */
export const LoadBalancer: React.FC<{ readonly center: Point }> = ({
  center,
}) => (
  <g transform={`translate(${center.x} ${center.y})`}>
    <circle
      r={LOAD_BALANCER_RADIUS}
      fill={COLORS.surface}
      stroke={COLORS.text}
      strokeWidth={4}
    />
    <g
      fill="none"
      stroke={COLORS.text}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 0 -28 V -4 M 0 -4 L -24 22 M 0 -4 L 24 22 M 0 -4 V 26" />
      <path d="M -26 8 V 24 H -10 M 26 8 V 24 H 10" />
    </g>
  </g>
);
