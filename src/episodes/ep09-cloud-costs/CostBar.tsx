import { StackedBar } from "../../components/StackedBar";
import { GROWTH, RESOURCE_IDS, RESOURCES, totalOf, type Costs } from "./costs";

/** The invoice as a bar. All of them share the scale. Inside an <svg>. */
export const CostBar: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height?: number;
  readonly costs: Costs;
}> = ({ x, y, width, height = 34, costs }) => (
  <StackedBar
    x={x}
    y={y}
    width={width}
    height={height}
    max={totalOf(GROWTH)}
    parts={RESOURCE_IDS.map((id) => ({
      id,
      value: costs[id],
      color: RESOURCES[id].color,
    }))}
  />
);
