import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Note } from "../Note";
import { SIGNAL_CARD, SignalCard, SIGNALS } from "../signals";
import { ERROR_PEAK, INCIDENT, minuteLabel } from "../telemetry";

/** "Al combinar estas señales" */
const COMBINE = 0.95;
/** Just before "podemos investigar", so the panel is never empty. */
const ROWS_AT = 1.6;

const EVIDENCE = {
  metrics: `${ERROR_PEAK} errores`,
  logs: "Timeout",
  traces: "Pagos",
};
const CARD = { y: 452, height: 256 };
const RESULT = { x: 75, y: 810, width: 930, height: 356 };
const ROWS = [
  { label: "Inicio", value: minuteLabel(INCIDENT) },
  { label: "Afectado", value: "Servicio de Pagos" },
  { label: "Hipótesis", value: "Conexión al proveedor" },
  { label: "Causa raíz", value: "Por confirmar" },
];

export const Diagnosis: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const combined = progress(time, COMBINE, COMBINE + 0.5);
  const links = SIGNALS.map((_, i) => ({
    from: {
      x: SIGNAL_CARD.left + i * SIGNAL_CARD.step + SIGNAL_CARD.width / 2,
      y: CARD.y + CARD.height,
    },
    to: { x: 540 + (i - 1) * 60, y: RESULT.y },
  }));
  const packets: Packet[] = links.flatMap((link, i) =>
    [0, 0.3, 0.6].map((delay) => ({
      ...link,
      id: `${i}-${delay}`,
      start: (COMBINE + 0.1 + delay) * fps,
      duration: 0.5 * fps,
      color: COLORS.brand,
    })),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        {links.map((link, i) => (
          <Connection key={i} {...link} active={combined} />
        ))}
        <TrafficFlow packets={packets} />
        {SIGNALS.map(({ kind, name }, i) => (
          <SignalCard
            key={kind}
            kind={kind}
            name={name}
            x={SIGNAL_CARD.left + i * SIGNAL_CARD.step}
            y={CARD.y}
            height={CARD.height}
            progress={progress(time, 0.2 + i * 0.12, 0.5 + i * 0.12)}
          >
            <text
              x={SIGNAL_CARD.width / 2}
              y={228}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={36}
              fill={COLORS.warning}
            >
              {EVIDENCE[kind]}
            </text>
          </SignalCard>
        ))}
        <g opacity={progress(time, COMBINE + 0.4, COMBINE + 0.7)}>
          <rect
            {...RESULT}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.brand}
            strokeWidth={5}
          />
        </g>
        {ROWS.map(({ label, value }, i) => (
          <g
            key={label}
            transform={`translate(${RESULT.x} ${RESULT.y + 72 + i * 80})`}
            opacity={progress(
              time,
              ROWS_AT + i * 0.45,
              ROWS_AT + 0.25 + i * 0.45,
            )}
          >
            {i > 0 ? (
              <path
                d={`M 34 -52 H ${RESULT.width - 34}`}
                stroke={COLORS.line}
                strokeWidth={3}
              />
            ) : null}
            <text
              x={38}
              fontFamily={FONTS.sans}
              fontWeight={500}
              fontSize={42}
              fill={COLORS.stable}
            >
              {label}
            </text>
            <text
              x={310}
              fontFamily={FONTS.sans}
              fontWeight={800}
              fontSize={48}
              fill={COLORS.text}
            >
              {value}
            </text>
          </g>
        ))}
        <Note y={1230} opacity={progress(time, 0.6, 0.9)} quiet fontSize={36}>
          Datos simulados
        </Note>
      </Canvas>
      <SceneTitle>Diagnóstico</SceneTitle>
    </AbsoluteFill>
  );
};
