import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { PodCard, podPosition } from "../../../components/Kubernetes";
import { MetricChart } from "../../../components/MetricChart";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";

/** "los logs" */
const LOGS = 1.35;
/** "las métricas" */
const METRICS = 2.3;
/** "detectar problemas" */
const PROBLEM = 5.7;
const FOUND = 6.5;

const ROWS = 5;
const PANEL = { x: 75, y: 446, width: 930, height: 316 };
const PODS = ["tienda-a1", "tienda-b2", "tienda-c3"];

/** Fictional requests. The third pod starts to fail. */
const LINES = [
  { at: LOGS, pod: 0, text: "200 GET /catalogo" },
  { at: LOGS + 0.35, pod: 2, text: "200 GET /carrito" },
  { at: LOGS + 0.8, pod: 1, text: "200 GET /ofertas" },
  { at: LOGS + 1.4, pod: 0, text: "200 POST /pedidos" },
  { at: LOGS + 2.1, pod: 1, text: "200 GET /catalogo" },
  { at: LOGS + 2.8, pod: 2, text: "200 GET /ofertas" },
  { at: LOGS + 3.5, pod: 0, text: "200 GET /carrito" },
  { at: PROBLEM, pod: 2, text: "500 POST /pedidos" },
  { at: PROBLEM + 0.35, pod: 1, text: "200 GET /ofertas" },
  { at: PROBLEM + 0.7, pod: 2, text: "500 POST /pedidos" },
];

const errors = (time: number) =>
  0.13 +
  0.03 * Math.sin(time * 5) +
  0.6 * progress(time, PROBLEM, PROBLEM + 0.8);

/** Logs and metrics tell the same story and point to one pod. */
export const Observability: React.FC = () => {
  const time = useSeconds();
  const shown = LINES.filter(({ at }) => time >= at).slice(-ROWS);
  const found = progress(time, FOUND, FOUND + 0.25);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.3, 0.6)}>
          <rect
            {...PANEL}
            rx={20}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={3}
          />
          <text
            x={PANEL.x + 24}
            y={PANEL.y + 48}
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={36}
            fill={COLORS.text}
          >
            Logs
          </text>
        </g>
        {shown.map(({ at, pod, text }, i) => {
          const error = text.startsWith("5");
          return (
            <text
              key={at}
              x={PANEL.x + 24}
              y={PANEL.y + 102 + i * 46}
              fontFamily={FONTS.mono}
              fontWeight={error ? 700 : 500}
              fontSize={34}
              fill={error ? COLORS.warning : COLORS.stable}
              opacity={progress(time, at, at + 0.12)}
              style={{ whiteSpace: "pre" }}
            >
              {`${PODS[pod]}  ${text}`}
            </text>
          );
        })}
        <g opacity={progress(time, METRICS - 0.4, METRICS)}>
          <MetricChart
            x={PANEL.x}
            y={786}
            width={PANEL.width}
            height={250}
            label="Métrica: errores por minuto"
            value={errors}
            threshold={0.45}
            range={[METRICS, 7.9]}
            now={time}
          />
        </g>
        {PODS.map((name, i) => (
          <PodCard
            key={name}
            {...podPosition(1062 - 58, i)}
            name={name}
            progress={progress(time, 0.5 + i * 0.1, 0.8 + i * 0.1)}
            alert={i === 2 ? found : 0}
          />
        ))}
        <text
          x={540}
          y={1240}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={40}
          fill={COLORS.text}
          opacity={found}
        >
          Ambas señales apuntan a tienda-c3
        </text>
      </Canvas>
      <SceneTitle fontSize={96}>Observabilidad</SceneTitle>
    </AbsoluteFill>
  );
};
