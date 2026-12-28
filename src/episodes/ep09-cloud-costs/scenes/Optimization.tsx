import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { BillPanel } from "../BillPanel";
import { costsAfter, CPU, REQUESTS, SAVINGS } from "../costs";
import { Autoscaling, CpuBars, Monitoring, Transfers } from "../Figures";
import { Note } from "../Note";

/** "ajustar la capacidad", "automatizar el escalado", "monitorear" */
const AT = { rightsizing: 2.4, autoscaling: 4.1, cleanup: 5.05, monitoring: 6 };

const CARD = { x: 75, y: 618, width: 930, height: 136, step: 148 };
const signed = (amount: number) =>
  amount > 0 ? `+$${amount}` : `−$${Math.abs(amount)}`;

type FigureProps = { readonly progress: number };

const ACTIONS = [
  {
    at: AT.rightsizing,
    title: "Ajustar capacidad",
    detail: `2 medianos · CPU ${CPU.rightsized} %`,
    Figure: ({ progress: p }: FigureProps) => (
      <CpuBars fill={1} rightsized={p} />
    ),
    value: signed(SAVINGS.rightsizing.amount),
  },
  {
    at: AT.autoscaling,
    title: "Escalado automático",
    detail: "Más servidores en los picos",
    Figure: ({ progress: p }: FigureProps) => <Autoscaling fill={p} />,
    value: signed(SAVINGS.autoscaling.amount),
  },
  {
    at: AT.cleanup,
    title: "Limpieza y caché",
    detail: "Sin copias ni datos de más",
    Figure: ({ progress: p }: FigureProps) => <Transfers fill={1} cached={p} />,
    value: signed(SAVINGS.cleanup.amount + SAVINGS.cache.amount),
  },
  {
    at: AT.monitoring,
    title: "Monitoreo continuo",
    detail: "Alertas si sube el consumo",
    Figure: ({ progress: p }: FigureProps) => <Monitoring fill={p} />,
    value: null,
  },
];

export const Optimization: React.FC = () => {
  const time = useSeconds();
  const applied = (at: number) => progress(time, at + 0.2, at + 0.7);
  const costs = costsAfter({
    rightsizing: applied(AT.rightsizing),
    autoscaling: applied(AT.autoscaling),
    cleanup: applied(AT.cleanup),
    cache: applied(AT.cleanup),
  });
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          <BillPanel
            y={440}
            costs={costs}
            detail={`Misma carga: ${REQUESTS.growth} solicitudes/s`}
          />
        </g>
        {ACTIONS.map(({ at, title, detail, value, Figure }, i) => {
          const listed = progress(time, 0.5 + i * 0.12, 0.8 + i * 0.12);
          const done = progress(time, at, at + 0.35);
          return (
            <g
              key={title}
              transform={`translate(${CARD.x} ${CARD.y + i * CARD.step})`}
              opacity={listed * (0.45 + 0.55 * done)}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={24}
                fill={COLORS.surface}
                stroke={done > 0.5 ? COLORS.stable : COLORS.line}
                strokeWidth={4}
              />
              <circle
                cx={70}
                cy={CARD.height / 2}
                r={28}
                fill="none"
                stroke={COLORS.muted}
                strokeWidth={4}
              />
              <CheckBadge x={70} y={CARD.height / 2} progress={done} />
              <text
                x={126}
                y={60}
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={44}
                fill={COLORS.text}
              >
                {title}
              </text>
              <text
                x={126}
                y={106}
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={34}
                fill={COLORS.stable}
              >
                {detail}
              </text>
              <g transform="translate(612 17) scale(0.94)">
                <Figure progress={progress(time, at + 0.2, at + 0.9)} />
              </g>
              {value ? (
                <text
                  x={CARD.width - 30}
                  y={87}
                  textAnchor="end"
                  fontFamily={FONTS.mono}
                  fontWeight={700}
                  fontSize={54}
                  fill={COLORS.text}
                  opacity={done}
                >
                  {value}
                </text>
              ) : null}
            </g>
          );
        })}
        <Note y={1250} opacity={progress(time, 0.6, 0.9)} quiet fontSize={35}>
          Resultado simulado, no un ahorro garantizado
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Optimización</SceneTitle>
    </AbsoluteFill>
  );
};
