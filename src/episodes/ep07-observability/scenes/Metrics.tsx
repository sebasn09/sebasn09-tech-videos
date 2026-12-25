import { AbsoluteFill, interpolate } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { MetricPanel } from "../MetricPanel";
import { Note } from "../Note";
import { ERRORS, INCIDENT, LATENCY, minuteLabel, MINUTES } from "../telemetry";

/** "detectar problemas": until here both metrics are healthy. */
const HEALTHY_UNTIL = 4.4;
/** "en el tiempo de respuesta" */
const LATENCY_RISES = 5.6;
/** "la tasa de errores" */
const ERRORS_RISE = 7.4;

const CHARTS = { first: 448, second: 786, height: 318 };
const TIMES_Y = 1148;
const minuteX = (minute: number) => 75 + (930 * minute) / MINUTES[1];

/** Healthy minutes first; the incident when the narration names the metric. */
const minuteAt = (time: number, rises: number) =>
  interpolate(
    time,
    [0.5, HEALTHY_UNTIL, rises, rises + 1.3],
    [0.4, INCIDENT - 0.4, INCIDENT, MINUTES[1]],
    clamp,
  );

export const Metrics: React.FC = () => {
  const time = useSeconds();
  const marker = progress(time, LATENCY_RISES, LATENCY_RISES + 0.4);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.25, 0.55)}>
          <MetricPanel
            metric={LATENCY}
            y={CHARTS.first}
            height={CHARTS.height}
            minute={minuteAt(time, LATENCY_RISES)}
          />
          <MetricPanel
            metric={ERRORS}
            y={CHARTS.second}
            height={CHARTS.height}
            minute={minuteAt(time, ERRORS_RISE)}
          />
          {[0, INCIDENT, MINUTES[1]].map((minute, i) => (
            <text
              key={minute}
              x={minuteX(minute)}
              y={TIMES_Y}
              textAnchor={(["start", "middle", "end"] as const)[i]}
              fontFamily={FONTS.mono}
              fontWeight={700}
              fontSize={34}
              fill={i === 1 ? COLORS.text : COLORS.stable}
              opacity={i === 1 ? marker : 1}
            >
              {minuteLabel(minute)}
            </text>
          ))}
        </g>
        <path
          d={`M ${minuteX(INCIDENT)} ${CHARTS.first + 108} V ${CHARTS.second + CHARTS.height}`}
          stroke={COLORS.brand}
          strokeWidth={5}
          strokeDasharray="4 14"
          strokeLinecap="round"
          opacity={marker}
        />
        <Note y={1224} opacity={progress(time, 0.6, 0.9)} quiet fontSize={36}>
          Datos simulados · Línea punteada: umbral de alerta
        </Note>
      </Canvas>
      <SceneTitle>Métricas</SceneTitle>
    </AbsoluteFill>
  );
};
