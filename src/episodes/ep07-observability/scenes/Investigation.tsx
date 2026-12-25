import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { LogEntry } from "../../../components/LogEntry";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { TraceWaterfall } from "../../../components/TraceWaterfall";
import { MetricPanel } from "../MetricPanel";
import { Note } from "../Note";
import { SignalIcon, type SignalKind } from "../signals";
import {
  ERRORS,
  INCIDENT,
  LOGS,
  minuteLabel,
  MINUTES,
  PAYMENTS,
  SPANS,
  TIMEOUT_LOG,
  TRACE_MS,
} from "../telemetry";
import { TRACE_TAG, TraceTag } from "../TraceTag";

/** "Las métricas revelan un aumento" */
const METRICS = { at: 0.25, rises: 1.2, window: 2.1 };
/** "Los logs muestran un fallo de conexión" */
const LOG = { at: 3.5, focus: 4.9 };
/** "Y las trazas", "el servicio de pagos" */
const TRACE = { at: 7, end: 8.7, payments: 9.2, result: 10.3 };

const PANEL = { x: 75, width: 930 };
const CHART = { y: 446, height: 216 };
const LOG_Y = 724;
const TRACE_Y = 944;
const minuteX = (minute: number) =>
  PANEL.x + (PANEL.width * minute) / MINUTES[1];

/** What two signals have in common. */
const Link: React.FC<{
  readonly y: number;
  readonly shown: number;
  readonly children: string;
}> = ({ y, shown, children }) => (
  <g opacity={shown}>
    <path
      d={`M 108 ${y - 32} V ${y + 14} m -11 -13 l 11 13 l 11 -13`}
      fill="none"
      stroke={COLORS.brand}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x={142}
      y={y + 3}
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={34}
      fill={COLORS.text}
    >
      {children}
    </text>
  </g>
);

const Header: React.FC<{
  readonly kind: SignalKind;
  readonly name: string;
}> = ({ kind, name }) => (
  <g>
    <SignalIcon kind={kind} x={PANEL.x + 46} y={36} scale={0.6} />
    <text
      x={PANEL.x + 88}
      y={50}
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={40}
      fill={COLORS.text}
    >
      {name}
    </text>
  </g>
);

export const Investigation: React.FC = () => {
  const time = useSeconds();
  const minute = mix(
    INCIDENT - 1,
    MINUTES[1],
    progress(time, METRICS.rises, METRICS.rises + 1.2, (t) => t),
  );
  const window = progress(time, METRICS.window, METRICS.window + 0.4);
  const logs = progress(time, LOG.at, LOG.at + 0.35);
  const trace = progress(time, TRACE.at, TRACE.at + 0.35);
  const payments = progress(time, TRACE.payments, TRACE.payments + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, METRICS.at, METRICS.at + 0.3)}>
          <MetricPanel
            metric={ERRORS}
            y={CHART.y}
            height={CHART.height}
            minute={minute}
            valueX={minuteX(INCIDENT) - 28}
          />
          <rect
            x={minuteX(INCIDENT)}
            y={CHART.y}
            width={PANEL.x + PANEL.width - minuteX(INCIDENT)}
            height={CHART.height}
            rx={14}
            fill={COLORS.brand}
            fillOpacity={0.14}
            stroke={COLORS.brand}
            strokeWidth={4}
            opacity={window}
          />
        </g>
        <Link y={694} shown={logs}>
          {`Misma ventana: ${minuteLabel(INCIDENT)} a ${minuteLabel(MINUTES[1])}`}
        </Link>
        <g transform={`translate(0 ${LOG_Y})`} opacity={logs}>
          <rect
            {...PANEL}
            height={184}
            rx={20}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={3}
          />
          <Header kind="logs" name="Logs" />
          <TraceTag
            x={PANEL.x + PANEL.width - TRACE_TAG.width - 14}
            y={10}
            active={trace}
          />
          <LogEntry
            x={PANEL.x + 12}
            y={68}
            width={PANEL.width - 24}
            log={LOGS[TIMEOUT_LOG]}
            focus={progress(time, LOG.focus, LOG.focus + 0.3)}
          />
        </g>
        <Link y={TRACE_Y - 4} shown={trace}>
          Trazas: mismo trace_id
        </Link>
        <g transform={`translate(0 ${TRACE_Y + 26})`} opacity={trace}>
          <rect
            {...PANEL}
            height={224}
            rx={20}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={3}
          />
          <TraceWaterfall
            x={PANEL.x + 26}
            y={8}
            width={PANEL.width - 52}
            spans={SPANS}
            elapsed={TRACE_MS * progress(time, TRACE.at + 0.3, TRACE.end)}
            rowHeight={52}
            fontSize={32}
            focus={{ index: PAYMENTS, progress: payments }}
          />
        </g>
        <Note
          y={1242}
          opacity={
            progress(time, METRICS.at, METRICS.at + 0.3) -
            progress(time, TRACE.result - 0.2, TRACE.result)
          }
          quiet
          fontSize={36}
        >
          Datos simulados
        </Note>
        <Note
          y={1242}
          opacity={progress(time, TRACE.result, TRACE.result + 0.3)}
          fontSize={36}
        >
          Componente afectado: Pagos · Causa por confirmar
        </Note>
      </Canvas>
      <SceneTitle>Investigación</SceneTitle>
    </AbsoluteFill>
  );
};
