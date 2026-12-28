import { COLORS } from "../../brand/theme";
import type { ResourceId } from "./costs";

const ICONS: Record<ResourceId, React.ReactNode> = {
  compute: (
    <path d="M -32 -28 H 32 V -4 H -32 Z M -32 6 H 32 V 30 H -32 Z M -18 -16 H -16 M -18 18 H -16 M 2 -16 H 18 M 2 18 H 18" />
  ),
  storage: (
    <path d="M -34 -28 H 34 V -8 H -34 Z M -28 -8 V 30 H 28 V -8 M -10 9 H 10" />
  ),
  database: (
    <path d="M -28 -20 C -28 -34 28 -34 28 -20 C 28 -6 -28 -6 -28 -20 V 20 C -28 34 28 34 28 20 V -20 M -28 0 C -28 14 28 14 28 0" />
  ),
  network: (
    <>
      <path d="M -4 -14 L -20 14 M 4 -14 L 20 14 M -14 22 H 14" />
      <circle cy={-22} r={9} />
      <circle cx={-24} cy={22} r={9} />
      <circle cx={24} cy={22} r={9} />
    </>
  ),
};

/** Icon of a resource, about 64 px wide. Render inside an <svg>. */
export const ResourceIcon: React.FC<{
  readonly id: ResourceId;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly color?: string;
}> = ({ id, x, y, scale = 1, color = COLORS.text }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill="none"
    stroke={color}
    strokeWidth={5.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICONS[id]}
  </g>
);
