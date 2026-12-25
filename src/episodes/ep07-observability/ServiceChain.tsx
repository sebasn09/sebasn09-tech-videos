import { COLORS } from "../../brand/theme";
import { StackNode, type StackKind } from "../../components/StackNode";
import { SPANS } from "./telemetry";

const KINDS: readonly StackKind[] = ["ui", "api", "logic", "api"];
export const SERVICE = {
  width: 210,
  height: 140,
  step: 240,
  left: 75,
} as const;
export const serviceX = (index: number) => SERVICE.left + index * SERVICE.step;

/** Services that a purchase goes through. Render inside an <svg>. */
export const ServiceChain: React.FC<{
  readonly y: number;
  /** Without the provider, which is external, only the own services. */
  readonly own?: boolean;
  /** 0-1 for each service. */
  readonly shown?: (index: number) => number;
  readonly active?: (index: number) => number;
}> = ({ y, own = false, shown = () => 1, active = () => 0 }) => (
  <g transform={`translate(${own ? SERVICE.step / 2 : 0} 0)`}>
    {SPANS.slice(0, own ? -1 : undefined).map(({ name }, i) => (
      <g key={name} opacity={shown(i)}>
        {i > 0 ? (
          <path
            d={`M ${serviceX(i) - SERVICE.step + SERVICE.width} ${y + SERVICE.height / 2} H ${serviceX(i)}`}
            stroke={COLORS.muted}
            strokeWidth={5}
          />
        ) : null}
        <StackNode
          x={serviceX(i)}
          y={y}
          width={SERVICE.width}
          height={SERVICE.height}
          kind={KINDS[i]}
          name={name.replace(" API", "")}
          active={active(i)}
          compact
        />
      </g>
    ))}
  </g>
);
