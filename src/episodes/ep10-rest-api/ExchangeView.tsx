import { COLORS, FONTS } from "../../brand/theme";
import { mix, progress, pulse } from "../../components/motion";
import type { HttpExchange } from "./api";
import { ApiServer } from "./ApiServer";
import { JsonText, RequestLine, StatusLine } from "./Http";
import { ORDER_ROW, OrdersApp, ordersAppHeight } from "./OrdersApp";

const APP_Y = 422;
const APP_BOTTOM = APP_Y + ordersAppHeight(4, ORDER_ROW);
const SERVER_Y = 1146;
const CARD = { x: 75, y: 880, width: 930, height: 246 } as const;

/** Seconds of the scene in which each step happens. */
export type ExchangeTimes = {
  /** The request leaves the application. */
  readonly request: number;
  /** It reaches the server. */
  readonly send: number;
  /** The response leaves the server. */
  readonly respond: number;
  /** The application shows the new state. */
  readonly update: number;
  /** The response disappears. Omit it to keep it until the end. */
  readonly clear?: number;
};

/** HTTP message between the application and the server. */
const Message: React.FC<{
  /** Vertical distance from its resting place. */
  readonly dy: number;
  readonly opacity: number;
  readonly color: string;
  readonly note: string;
  readonly body?: readonly string[];
  /** What it says when it has no body. */
  readonly empty: string;
  readonly children: React.ReactNode;
}> = ({ dy, opacity, color, note, body, empty, children }) =>
  opacity > 0 ? (
    <g transform={`translate(${CARD.x} ${CARD.y + dy})`} opacity={opacity}>
      <rect
        width={CARD.width}
        height={CARD.height}
        rx={24}
        fill={COLORS.background}
        stroke={color}
        strokeWidth={5}
      />
      {children}
      <text
        x={CARD.width - 32}
        y={62}
        textAnchor="end"
        fontFamily={FONTS.sans}
        fontWeight={500}
        fontSize={34}
        fill={COLORS.stable}
      >
        {note}
      </text>
      {body ? (
        <JsonText x={32} y={124} lines={body} size={37} lineHeight={47} />
      ) : (
        <text
          x={CARD.width / 2}
          y={166}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={500}
          fontSize={40}
          fill={COLORS.stable}
        >
          {empty}
        </text>
      )}
    </g>
  ) : null;

/**
 * One request and its response between the application and the server. With
 * `loading`, the application has no orders until the response arrives.
 */
export const ExchangeView: React.FC<{
  readonly time: number;
  readonly exchange: HttpExchange;
  readonly times: ExchangeTimes;
  readonly requestNote: string;
  readonly loading?: boolean;
}> = ({ time, exchange, times, requestNote, loading = false }) => {
  const { method, path, requestBody, status, responseBody } = exchange;
  const { request, send, respond, update, clear = Infinity } = times;
  const enter = progress(time, request, request + 0.35);
  const sent = progress(time, send, send + 0.3);
  const answer = progress(time, respond, respond + 0.35);
  const cleared = clear === Infinity ? 0 : progress(time, clear, clear + 0.2);
  const updated = progress(time, update, update + 0.5);
  const busy =
    progress(time, send + 0.15, send + 0.3) *
    (1 - progress(time, respond, respond + 0.25));
  return (
    <g>
      <path
        d={`M 540 ${APP_BOTTOM} V ${SERVER_Y}`}
        stroke={COLORS.muted}
        strokeWidth={6}
        strokeDasharray="4 14"
        strokeLinecap="round"
      />
      <OrdersApp
        y={APP_Y}
        before={exchange.before}
        after={exchange.after}
        next={loading ? 0 : updated}
        loaded={loading ? updated : 1}
      />
      <Message
        dy={mix(-70, 0, enter) + 120 * sent}
        opacity={enter * (1 - sent)}
        color={COLORS.brand}
        note={requestNote}
        body={requestBody}
        empty="Solicitud sin cuerpo"
      >
        <RequestLine x={28} y={50} method={method} path={path} />
      </Message>
      <Message
        dy={120 * (1 - answer) - 70 * cleared}
        opacity={answer * (1 - cleared)}
        color={COLORS.stable}
        note="Respuesta"
        body={responseBody}
        empty="Respuesta sin cuerpo"
      >
        <StatusLine
          x={28}
          y={50}
          code={status}
          progress={progress(time, respond + 0.15, respond + 0.5)}
        />
      </Message>
      <ApiServer y={SERVER_Y} time={time} busy={busy} />
      <rect
        x={75}
        y={APP_Y}
        width={930}
        height={APP_BOTTOM - APP_Y}
        rx={24}
        fill="none"
        stroke={COLORS.brand}
        strokeWidth={6}
        opacity={pulse(time, update, 0.8)}
      />
    </g>
  );
};
