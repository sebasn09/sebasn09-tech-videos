import { AbsoluteFill, Easing } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { clickTime, Cursor } from "../../../components/Cursor";
import { progress, pulse } from "../../../components/motion";
import { DeployCounter } from "../DeployCounter";
import { FLAG_CARD, FlagCard, TOGGLE } from "../FlagCard";
import { Note } from "../Note";
import { PaymentScreen } from "../PaymentScreen";

const FLAG_Y = 370;
/** Just before "activar". */
const SWITCH = {
  x: TOGGLE.x + 20,
  y: FLAG_Y + TOGGLE.y + 10,
  at: 0.6,
  click: true,
};
const ON = clickTime(SWITCH);
/** "sin volver a desplegar" */
const NO_DEPLOY = 2.8;

export const Hook: React.FC = () => {
  const time = useSeconds();
  const on = progress(time, ON, ON + 0.2);
  const wave = progress(time, ON + 0.05, ON + 0.6);
  return (
    <AbsoluteFill>
      <Canvas>
        <FlagCard
          y={FLAG_Y}
          on={on}
          detail={on > 0.5 ? "Activada" : "Desactivada"}
          pulse={pulse(time, ON, 0.6)}
        />
        <PaymentScreen
          y={556}
          next={progress(time, ON + 0.1, ON + 0.5, Easing.inOut(Easing.cubic))}
        />
        {wave > 0 && wave < 1 ? (
          <rect
            x={FLAG_CARD.x - 40 * wave}
            y={FLAG_Y - 40 * wave}
            width={FLAG_CARD.width + 80 * wave}
            height={FLAG_CARD.height + 80 * wave}
            rx={28 + 40 * wave}
            fill="none"
            stroke={COLORS.brand}
            strokeWidth={8}
            opacity={1 - wave}
          />
        ) : null}
        <DeployCounter
          y={1096}
          progress={progress(time, NO_DEPLOY, NO_DEPLOY + 0.35)}
        />
        <Note y={1236} opacity={1} quiet fontSize={36}>
          Ejemplo simulado
        </Note>
        <Cursor
          time={time}
          stops={[{ x: SWITCH.x + 60, y: SWITCH.y + 250, at: 0 }, SWITCH]}
        />
      </Canvas>
    </AbsoluteFill>
  );
};
