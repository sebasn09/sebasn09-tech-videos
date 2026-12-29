import { COLORS, FONTS } from "../../brand/theme";
import { BROWSER_BAR, BrowserWindow } from "../../components/BrowserWindow";
import type { Order, Status } from "./api";

const WIDTH = 930;
/** Height of each order when there is a message below. */
export const ORDER_ROW = 92;
const PILL = { width: 222, height: 56 } as const;

const PILL_STYLE: Record<
  Status,
  { fill: string; stroke: string; text: string }
> = {
  pendiente: {
    fill: "transparent",
    stroke: COLORS.muted,
    text: COLORS.stable,
  },
  "en curso": { fill: COLORS.brand, stroke: COLORS.brand, text: COLORS.text },
  completada: {
    fill: COLORS.stable,
    stroke: COLORS.stable,
    text: COLORS.background,
  },
};

/** State of an order. (x, y) is its center. */
export const StatusPill: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly status: Status;
}> = ({ x, y, status }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      x={-PILL.width / 2}
      y={-PILL.height / 2}
      width={PILL.width}
      height={PILL.height}
      rx={PILL.height / 2}
      fill={PILL_STYLE[status].fill}
      stroke={PILL_STYLE[status].stroke}
      strokeWidth={3}
    />
    <text
      y={12}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={34}
      fill={PILL_STYLE[status].text}
    >
      {status}
    </text>
  </g>
);

const Row: React.FC<{ order: Order; height: number }> = ({ order, height }) => (
  <g>
    <text
      x={34}
      y={height / 2 + 16}
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={46}
      fill={COLORS.text}
    >
      {order.id}
    </text>
    <text
      x={150}
      y={height / 2 - 6}
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={40}
      fill={COLORS.text}
    >
      {order.servicio}
    </text>
    <text
      x={150}
      y={height / 2 + 30}
      fontFamily={FONTS.sans}
      fontWeight={500}
      fontSize={32}
      fill={COLORS.stable}
    >
      {order.cliente}
    </text>
    <StatusPill
      x={WIDTH - 30 - PILL.width / 2}
      y={height / 2}
      status={order.estado}
    />
  </g>
);

const Skeleton: React.FC<{ height: number }> = ({ height }) => (
  <g fill={COLORS.line}>
    <rect x={34} y={height / 2 - 16} width={84} height={32} rx={8} />
    <rect x={150} y={height / 2 - 30} width={300} height={26} rx={8} />
    <rect x={150} y={height / 2 + 10} width={200} height={20} rx={8} />
    <rect
      x={WIDTH - 30 - PILL.width}
      y={height / 2 - PILL.height / 2}
      width={PILL.width}
      height={PILL.height}
      rx={PILL.height / 2}
    />
  </g>
);

export const ordersAppHeight = (slots: number, rowHeight: number) =>
  BROWSER_BAR + slots * rowHeight + 8;

/**
 * The service-order application. `next` goes from the orders in `before` to
 * the ones in `after`. Render inside an <svg>.
 */
export const OrdersApp: React.FC<{
  readonly y: number;
  readonly before: readonly Order[];
  readonly after?: readonly Order[];
  readonly next?: number;
  /** 0 while the orders are loading, 1 when they arrived. */
  readonly loaded?: number;
  readonly slots?: number;
  readonly rowHeight?: number;
}> = ({
  y,
  before,
  after = before,
  next = 0,
  loaded = 1,
  slots = 4,
  rowHeight = ORDER_ROW,
}) => {
  const ids = [...new Set([...before, ...after].map(({ id }) => id))];
  const find = (orders: readonly Order[], id: number) =>
    orders.find((order) => order.id === id);
  return (
    <BrowserWindow
      x={75}
      y={y}
      width={WIDTH}
      height={ordersAppHeight(slots, rowHeight)}
      url="ordenes.example"
    >
      {ids.map((id, i) => {
        const old = find(before, id);
        const current = find(after, id);
        const changes = old !== current;
        // Rows arrive one after another.
        const shown = Math.min(1, Math.max(0, loaded * ids.length - i));
        const exists = old && current ? 1 : current ? next : 1 - next;
        return (
          <g key={id} transform={`translate(0 ${4 + i * rowHeight})`}>
            {i > 0 ? (
              <path
                d={`M 30 0 H ${WIDTH - 30}`}
                stroke={COLORS.line}
                strokeWidth={2}
                opacity={exists}
              />
            ) : null}
            <g opacity={Math.max(0, 1 - shown * 2)}>
              <Skeleton height={rowHeight} />
            </g>
            {changes ? (
              <rect
                x={10}
                y={5}
                width={WIDTH - 20}
                height={rowHeight - 10}
                rx={16}
                fill={COLORS.brand}
                fillOpacity={0.16}
                stroke={COLORS.brand}
                strokeWidth={4}
                opacity={current ? next : exists}
              />
            ) : null}
            {old ? (
              <g
                opacity={
                  Math.max(0, shown * 2 - 1) *
                    (changes ? Math.max(0, 1 - next * 2) : 1) || 0
                }
              >
                <Row order={old} height={rowHeight} />
              </g>
            ) : null}
            {changes && current ? (
              <g
                opacity={Math.max(0, next * 2 - 1)}
                transform={old ? undefined : `translate(0 ${(1 - next) * 30})`}
              >
                <Row order={current} height={rowHeight} />
              </g>
            ) : null}
          </g>
        );
      })}
    </BrowserWindow>
  );
};
