import { COLORS, FONTS } from "../../brand/theme";
import { CostBar } from "./CostBar";
import { dollars, totalOf, type Costs } from "./costs";

export const BILL = { x: 75, width: 930, height: 156 } as const;

/** Total of the month in one strip. Render inside an <svg>. */
export const BillPanel: React.FC<{
  readonly y: number;
  readonly costs: Costs;
  /** What the invoice pays for. */
  readonly detail: string;
  readonly color?: string;
}> = ({ y, costs, detail, color = COLORS.text }) => (
  <g transform={`translate(${BILL.x} ${y})`}>
    <rect
      width={BILL.width}
      height={BILL.height}
      rx={26}
      fill={COLORS.surface}
      stroke={COLORS.stable}
      strokeWidth={4}
    />
    <text
      x={34}
      y={52}
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={40}
      fill={COLORS.text}
    >
      Factura mensual
    </text>
    <text
      x={34}
      y={94}
      fontFamily={FONTS.sans}
      fontWeight={500}
      fontSize={33}
      fill={COLORS.stable}
    >
      {detail}
    </text>
    <text
      x={BILL.width - 34}
      y={90}
      textAnchor="end"
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={88}
      letterSpacing={-3}
      fill={color}
    >
      {dollars(totalOf(costs))}
    </text>
    <CostBar x={34} y={114} width={BILL.width - 68} height={22} costs={costs} />
  </g>
);
