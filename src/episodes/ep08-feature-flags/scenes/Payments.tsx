import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Person } from "../../../components/Users";
import { OFF } from "../flag";
import { FLAG_CARD, FlagCard } from "../FlagCard";
import { Implementations } from "../Implementations";
import { Note } from "../Note";

/** "un nuevo sistema de pagos" */
const NEW_PAYMENT = 1.8;
/** "pero todavía no quieres habilitarlo" */
const DISABLED = 4.2;

const PEOPLE = [340, 440, 540, 640, 740];
const PEOPLE_Y = 498;
const FLAG_Y = 652;
const PRODUCTION = { x: 45, y: 866, width: 990, height: 324 };

export const Payments: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          {PEOPLE.map((x) => (
            <Person
              key={x}
              x={x}
              y={PEOPLE_Y}
              scale={1.1}
              fill={COLORS.stable}
            />
          ))}
          <text
            x={540}
            y={PEOPLE_Y + 82}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={38}
            fill={COLORS.text}
          >
            Usuarios habituales
          </text>
          <Connection
            from={{ x: 540, y: PEOPLE_Y + 100 }}
            to={{ x: 540, y: FLAG_Y }}
          />
          <FlagCard
            y={FLAG_Y}
            on={0}
            detail="Desactivada"
            pulse={pulse(time, DISABLED, 1)}
          />
          <rect
            {...PRODUCTION}
            rx={32}
            fill="none"
            stroke={COLORS.muted}
            strokeWidth={4}
            strokeDasharray="16 12"
          />
          <text
            x={PRODUCTION.x + 34}
            y={PRODUCTION.y + 54}
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={34}
            fill={COLORS.stable}
          >
            Producción
          </text>
        </g>
        <Implementations
          time={time}
          from={FLAG_Y + FLAG_CARD.height}
          y={PRODUCTION.y + 72}
          rulesAt={() => OFF}
          newActive={0}
          shown={{
            current: progress(time, 0.4, 0.7),
            new: progress(time, NEW_PAYMENT, NEW_PAYMENT + 0.4),
          }}
          start={0.9}
        />
        <Note
          y={1242}
          opacity={progress(time, NEW_PAYMENT + 0.5, NEW_PAYMENT + 0.8)}
          fontSize={36}
        >
          Ejemplo: las dos versiones ya están desplegadas
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Sistema de pagos</SceneTitle>
    </AbsoluteFill>
  );
};
