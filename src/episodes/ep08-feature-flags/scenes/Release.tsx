import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { STAGES } from "../flag";
import { Note } from "../Note";

/** "separar el despliegue", "del lanzamiento" */
const DEPLOY = 1.2;
const LAUNCH = 3.4;
const LAUNCH_STEP = 0.32;

/** Both timelines share this axis, in days. */
const DAYS = 8;
const DEPLOY_DAY = 1;
const LAUNCH_DAY = 4;
const AXIS = { left: 130, right: 970 };
const dayX = (day: number) =>
  AXIS.left + ((day - 1) / DAYS) * (AXIS.right - AXIS.left);

const DEPLOY_CARD = { x: 75, y: 446, width: 930, height: 260 };
const LAUNCH_CARD = { x: 75, y: 732, width: 930, height: 360 };
const BAR_BASE = LAUNCH_CARD.y + LAUNCH_CARD.height - 24;
const BAR_MAX = 170;

const cardTitle = {
  fontFamily: FONTS.sans,
  fontWeight: 800,
  fontSize: 46,
  fill: COLORS.text,
} as const;
const cardText = {
  fontFamily: FONTS.sans,
  fontWeight: 500,
  fontSize: 36,
  fill: COLORS.stable,
} as const;

export const Release: React.FC = () => {
  const time = useSeconds();
  const deployed = progress(time, DEPLOY, DEPLOY + 0.3);
  const installed = progress(time, DEPLOY + 0.2, LAUNCH, (t) => t);
  const launched = progress(time, LAUNCH, LAUNCH + 0.3);
  const barY = DEPLOY_CARD.y + 160;
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          {[DEPLOY_CARD, LAUNCH_CARD].map((card) => (
            <rect
              key={card.y}
              {...card}
              rx={26}
              fill={COLORS.surface}
              stroke={COLORS.line}
              strokeWidth={4}
            />
          ))}
          <text {...cardTitle} x={110} y={DEPLOY_CARD.y + 62}>
            Despliegue
          </text>
          <text {...cardText} x={110} y={DEPLOY_CARD.y + 110}>
            El código llega a producción
          </text>
          <text {...cardTitle} x={110} y={LAUNCH_CARD.y + 62}>
            Lanzamiento
          </text>
          <text {...cardText} x={110} y={LAUNCH_CARD.y + 110}>
            La flag lo muestra a los usuarios
          </text>
          {[DEPLOY_DAY, LAUNCH_DAY, DAYS].map((day) => (
            <text
              key={day}
              x={dayX(day) + (day === DEPLOY_DAY ? 0 : 50)}
              y={1144}
              textAnchor="middle"
              fontFamily={FONTS.mono}
              fontWeight={700}
              fontSize={34}
              fill={COLORS.stable}
            >
              {`Día ${day}`}
            </text>
          ))}
        </g>
        <rect
          x={dayX(DEPLOY_DAY)}
          y={barY}
          width={(AXIS.right - AXIS.left) * installed}
          height={70}
          rx={16}
          fill={COLORS.line}
          stroke={COLORS.stable}
          strokeWidth={3}
          opacity={installed > 0 ? 1 : 0}
        />
        <text
          {...cardText}
          x={dayX(DEPLOY_DAY) + 56}
          y={barY + 48}
          fontWeight={700}
          fill={COLORS.text}
          opacity={progress(time, DEPLOY + 1.4, DEPLOY + 1.7)}
        >
          Pago nuevo instalado
        </text>
        <circle
          cx={dayX(DEPLOY_DAY)}
          cy={barY + 35}
          r={mix(0, 30, deployed)}
          fill={COLORS.text}
        />
        <g opacity={progress(time, DEPLOY + 1.4, DEPLOY + 1.7)}>
          <path
            d={`M ${dayX(DEPLOY_DAY)} ${BAR_BASE - 34} H ${dayX(LAUNCH_DAY) - 12}`}
            stroke={COLORS.muted}
            strokeWidth={5}
            strokeDasharray="4 14"
            strokeLinecap="round"
          />
          <text
            {...cardText}
            x={(dayX(DEPLOY_DAY) + dayX(LAUNCH_DAY)) / 2 - 6}
            y={BAR_BASE - 60}
            textAnchor="middle"
          >
            Sin usuarios
          </text>
        </g>
        <path
          d={`M ${dayX(LAUNCH_DAY)} ${barY + 82} V ${LAUNCH_CARD.y} M ${dayX(LAUNCH_DAY)} ${LAUNCH_CARD.y + 140} V ${BAR_BASE}`}
          stroke={COLORS.brand}
          strokeWidth={5}
          strokeDasharray="4 14"
          strokeLinecap="round"
          opacity={launched}
        />
        {STAGES.map(({ label, rules }, i) => {
          const at = LAUNCH + i * LAUNCH_STEP;
          const shown = progress(time, at, at + 0.3);
          // The team is not part of the percentage: a minimum height.
          const height =
            (18 + (BAR_MAX - 18) * (rules.percentage / 100)) * shown;
          const x = dayX(LAUNCH_DAY + i) + 8;
          const width = dayX(2) - dayX(1) - 12;
          return (
            <g key={label} opacity={shown}>
              <rect
                x={x}
                y={BAR_BASE - height}
                width={width}
                height={height}
                rx={8}
                fill={COLORS.brand}
              />
              <text
                x={x + width / 2}
                y={BAR_BASE - height - 14}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={i === 0 ? 30 : 34}
                fill={COLORS.text}
              >
                {label}
              </text>
            </g>
          );
        })}
        <Note y={1236} opacity={progress(time, 0.5, 0.8)} quiet fontSize={36}>
          Calendario simulado
        </Note>
      </Canvas>
      <SceneTitle fontSize={84}>Desplegar no es lanzar</SceneTitle>
    </AbsoluteFill>
  );
};
