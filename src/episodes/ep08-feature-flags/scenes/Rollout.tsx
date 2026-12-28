import { AbsoluteFill, interpolateColors } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Person } from "../../../components/Users";
import {
  CUSTOMERS,
  evaluate,
  OFF,
  STAGES,
  TEAM,
  VARIANTS,
  type Rules,
  type User,
} from "../flag";
import { Note } from "../Note";

/** "tu equipo", "pequeño porcentaje", "aumentar", "disponibilidad"... */
const STARTS = [1.75, 4.0, 6.5, 7.25, 8.0];

const rulesAt = (time: number): Rules =>
  STAGES.reduce<Rules>(
    (rules, stage, i) => (time >= STARTS[i] ? stage.rules : rules),
    OFF,
  );
/** 0-1, eased color of a user since the stage that includes them. */
const newness = (user: User, time: number) => {
  const stage = STAGES.findIndex(
    ({ rules }) => evaluate(user, rules) === "new",
  );
  return progress(time, STARTS[stage], STARTS[stage] + 0.3);
};
const colorOf = (user: User, time: number) =>
  interpolateColors(
    newness(user, time),
    [0, 1],
    [VARIANTS.current.color, VARIANTS.new.color],
  );

const STEP = { y: 440, width: 174, height: 78, gap: 15 };
const TEAM_BOX = { x: 75, y: 548, width: 930, height: 132 };
const GRID = { x: 75, y: 706, width: 930, height: 316 };
const COLUMNS = 10;

/** One customer whose requests show that the assignment is stable. */
const FOLLOWED = CUSTOMERS.find(({ bucket }) => bucket === 5) ?? CUSTOMERS[0];
const REQUESTS = { from: 0.9, every: 0.62, count: 13 };

const heading = {
  fontFamily: FONTS.sans,
  fontWeight: 700,
  fontSize: 38,
  fill: COLORS.text,
} as const;

export const Rollout: React.FC = () => {
  const time = useSeconds();
  const rules = rulesAt(time);
  const reached = CUSTOMERS.filter(
    (user) => evaluate(user, rules) === "new",
  ).length;
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          {STAGES.map(({ label }, i) => {
            const done = progress(time, STARTS[i], STARTS[i] + 0.25);
            const x = 75 + i * (STEP.width + STEP.gap);
            return (
              <g key={label} transform={`translate(${x} ${STEP.y})`}>
                <rect
                  width={STEP.width}
                  height={STEP.height}
                  rx={18}
                  fill={COLORS.brand}
                  fillOpacity={done}
                  stroke={interpolateColors(
                    done,
                    [0, 1],
                    [COLORS.line, COLORS.brand],
                  )}
                  strokeWidth={4}
                />
                <text
                  {...heading}
                  x={STEP.width / 2}
                  y={53}
                  textAnchor="middle"
                  fontWeight={800}
                  fontSize={40}
                  fill={done > 0.5 ? COLORS.text : COLORS.muted}
                >
                  {label}
                </text>
              </g>
            );
          })}
          {[TEAM_BOX, GRID].map((box) => (
            <rect
              key={box.y}
              {...box}
              rx={24}
              fill={COLORS.surface}
              stroke={COLORS.line}
              strokeWidth={4}
            />
          ))}
          <text {...heading} x={TEAM_BOX.x + 34} y={TEAM_BOX.y + 80}>
            Equipo interno
          </text>
          {TEAM.map((user, i) => (
            <Person
              key={user.bucket}
              x={560 + i * 112}
              y={TEAM_BOX.y + 70}
              scale={1.05}
              fill={colorOf(user, time)}
            />
          ))}
          <text {...heading} x={GRID.x + 34} y={GRID.y + 56}>
            Clientes elegibles
          </text>
          <text
            {...heading}
            x={GRID.x + GRID.width - 34}
            y={GRID.y + 56}
            textAnchor="end"
            fill={reached > 0 ? COLORS.text : COLORS.muted}
          >
            {`${reached} de ${CUSTOMERS.length}`}
          </text>
          {CUSTOMERS.map((user, i) => {
            const x = GRID.x + 51 + (i % COLUMNS) * 92;
            const y = GRID.y + 122 + Math.floor(i / COLUMNS) * 116;
            return (
              <g key={user.bucket}>
                <Person x={x} y={y} scale={0.85} fill={colorOf(user, time)} />
                <text
                  x={x}
                  y={y + 58}
                  textAnchor="middle"
                  fontFamily={FONTS.mono}
                  fontWeight={700}
                  fontSize={30}
                  fill={COLORS.stable}
                >
                  {user.bucket}
                </text>
              </g>
            );
          })}
        </g>
        <g opacity={progress(time, 0.6, 0.9)}>
          <text {...heading} x={75} y={1094}>
            {`Cliente ${FOLLOWED.bucket}`}
          </text>
          {Array.from({ length: REQUESTS.count }, (_, i) => {
            const at = REQUESTS.from + i * REQUESTS.every;
            const variant = evaluate(FOLLOWED, rulesAt(at));
            return (
              <circle
                key={i}
                cx={320 + i * 55}
                cy={1081}
                r={19 * progress(time, at, at + 0.2)}
                fill={VARIANTS[variant].color}
              />
            );
          })}
        </g>
        <Note y={1172} opacity={progress(time, 2.4, 2.7)} fontSize={38}>
          Su número fijo evita que cambie en cada solicitud
        </Note>
        <Note y={1236} opacity={progress(time, 0.6, 0.9)} quiet fontSize={36}>
          Datos simulados · Rojo: pago nuevo
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Activación gradual</SceneTitle>
    </AbsoluteFill>
  );
};
