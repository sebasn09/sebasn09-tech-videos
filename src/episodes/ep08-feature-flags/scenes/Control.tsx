import { AbsoluteFill, interpolateColors } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Person } from "../../../components/Users";
import { CUSTOMERS, evaluate, OFF, STAGES, TEAM, VARIANTS } from "../flag";
import { FlagCard } from "../FlagCard";
import { Note } from "../Note";

/** "y controlar quién tiene acceso" */
const RULE = 4.75;

const PEOPLE = [
  { name: "Ana", group: "Equipo interno", user: TEAM[0] },
  { name: "Luis", group: "Cliente", user: CUSTOMERS[4] },
  { name: "Sara", group: "Cliente", user: CUSTOMERS[9] },
];
const ROW = { x: 75, y: 624, width: 930, height: 150, step: 172 };
const RESULT = { x: 590, y: 32, width: 306, height: 86 };

export const Control: React.FC = () => {
  const time = useSeconds();
  const on = progress(time, RULE, RULE + 0.25);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          <FlagCard
            y={446}
            on={on}
            detail={on > 0.5 ? "Regla: equipo interno" : "Desactivada"}
            pulse={pulse(time, RULE, 0.8)}
          />
        </g>
        {PEOPLE.map(({ name, group, user }, i) => {
          const shown = progress(time, 0.5 + i * 0.25, 0.8 + i * 0.25);
          // The flag is evaluated for one person after another.
          const at = RULE + 0.25 + i * 0.25;
          const variant = evaluate(user, time < at ? OFF : STAGES[0].rules);
          const isNew = variant === "new" ? progress(time, at, at + 0.25) : 0;
          const color = interpolateColors(
            isNew,
            [0, 1],
            [COLORS.stable, COLORS.brand],
          );
          return (
            <g
              key={name}
              transform={`translate(${ROW.x} ${ROW.y + i * ROW.step})`}
              opacity={shown}
            >
              <rect
                width={ROW.width}
                height={ROW.height}
                rx={26}
                fill={COLORS.surface}
                stroke={COLORS.line}
                strokeWidth={4 + 5 * pulse(time, at, 0.4)}
              />
              <Person x={84} y={76} scale={1.3} fill={color} />
              <text
                x={156}
                y={70}
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={48}
                fill={COLORS.text}
              >
                {name}
              </text>
              <text
                x={156}
                y={116}
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={36}
                fill={COLORS.stable}
              >
                {group}
              </text>
              <path
                d="M 470 75 H 556 m -18 -16 l 18 16 l -18 16"
                fill="none"
                stroke={color}
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                {...RESULT}
                rx={18}
                fill={COLORS.brand}
                fillOpacity={isNew}
                stroke={color}
                strokeWidth={4}
              />
              <text
                x={RESULT.x + RESULT.width / 2}
                y={RESULT.y + 57}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={42}
                fill={COLORS.text}
              >
                {VARIANTS[variant].name}
              </text>
            </g>
          );
        })}
        <Note y={1180} opacity={progress(time, 1.4, 1.7)} fontSize={37}>
          Ejemplo: mismo código en producción para todos
        </Note>
        <Note
          y={1242}
          opacity={progress(time, RULE + 0.2, RULE + 0.5)}
          quiet
          fontSize={36}
        >
          No reemplaza la autenticación ni los permisos
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Quién ve cada pago</SceneTitle>
    </AbsoluteFill>
  );
};
