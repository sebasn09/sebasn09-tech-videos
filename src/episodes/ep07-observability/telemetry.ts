import { interpolate } from "remotion";
import { clamp } from "../../components/animation";
import type { Span } from "../../components/TraceWaterfall";

/**
 * Simulated telemetry of one incident. Every scene reads it from here, so the
 * metrics, the logs and the trace always tell the same story.
 */

/** The failing request. Each span contains the next one, in milliseconds. */
export const SPANS: readonly Span[] = [
  { name: "Frontend", start: 0, duration: 3600 },
  { name: "Checkout API", start: 120, duration: 3400 },
  { name: "Pagos", start: 240, duration: 3220 },
  /** The call to the provider, as the payment service sees it. */
  { name: "Proveedor", start: 420, duration: 3000, failed: true },
];
export const PAYMENTS = 2;
const [FRONTEND, CHECKOUT, , PROVIDER] = SPANS;
export const TRACE_MS = FRONTEND.duration;
export const TRACE_ID = "7f3a9c";
export const TIMEOUT_MS = PROVIDER.duration;

/** The request starts at 14:03:12.100. */
const REQUEST_MS = 12_100;
const clock = (offset: number) => {
  const ms = REQUEST_MS + offset;
  const seconds = String(Math.floor(ms / 1000)).padStart(2, "0");
  return `14:03:${seconds}.${String(ms % 1000).padStart(3, "0")}`;
};

/** What each service wrote during that request. */
export const LOGS = [
  {
    time: clock(CHECKOUT.start),
    level: "INFO",
    service: "checkout",
    message: "Pedido recibido",
  },
  {
    time: clock(SPANS[PAYMENTS].start),
    level: "INFO",
    service: "pagos",
    message: "Cobro iniciado",
  },
  {
    time: clock(PROVIDER.start + TIMEOUT_MS / 2),
    level: "WARN",
    service: "pagos",
    message: `Proveedor sin respuesta: ${TIMEOUT_MS / 2} ms`,
  },
  {
    time: clock(PROVIDER.start + TIMEOUT_MS),
    level: "ERROR",
    service: "pagos",
    message: `Timeout de conexión: ${TIMEOUT_MS} ms`,
  },
  {
    time: clock(CHECKOUT.start + CHECKOUT.duration),
    level: "ERROR",
    service: "checkout",
    message: "No se pudo completar el pago",
  },
] as const;
/** Position in LOGS of the event that explains the failure. */
export const TIMEOUT_LOG = 3;

/** The metrics cover ten minutes, from 13:55 to 14:05. */
export const MINUTES = [0, 10] as const;
/** 14:02 */
export const INCIDENT = 7;
export const minuteLabel = (minute: number) => {
  const total = 13 * 60 + 55 + minute;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const during = (minute: number) =>
  interpolate(minute, [INCIDENT, INCIDENT + 0.9], [0, 1], clamp);

type Metric = {
  readonly name: string;
  readonly normal: number;
  readonly limit: number;
  /** Top of the vertical axis. */
  readonly max: number;
  readonly at: (minute: number) => number;
  readonly format: (value: number) => string;
};

const oneDecimal = (value: number) => value.toFixed(1).replace(".", ",");

/**
 * With 18 % of the requests waiting for the timeout, the 95th percentile is the
 * length of the failing trace.
 */
export const LATENCY: Metric = {
  name: "Tiempo de respuesta (p95)",
  normal: 0.8,
  limit: 2,
  max: 5.4,
  at: (minute) =>
    0.8 +
    (TRACE_MS / 1000 - 0.8) * during(minute) +
    0.04 * Math.sin(minute * 9),
  format: (value) => `${oneDecimal(value)} s`,
};
export const ERRORS: Metric = {
  name: "Tasa de errores",
  normal: 0.4,
  limit: 5,
  max: 27,
  at: (minute) =>
    0.4 +
    17.6 * during(minute) +
    0.04 * Math.sin(minute * 8) +
    0.35 * during(minute) * Math.sin(minute * 11),
  format: (value) => `${value < 1 ? oneDecimal(value) : Math.round(value)} %`,
};
export const ERROR_PEAK = ERRORS.format(18);

/** Height in the chart (0-1). Zero stays above the border of the card. */
export const plot = ({ max }: Metric, value: number) =>
  0.08 + (0.92 * value) / max;
export type { Metric };
