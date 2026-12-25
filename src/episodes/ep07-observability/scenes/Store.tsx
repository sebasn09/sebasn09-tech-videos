import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Person } from "../../../components/Users";
import { STORE, StoreCheckout } from "../StoreCheckout";

/** "los usuarios" */
const USERS = 1.9;
const PAY = 2.3;
/** "no pueden completar" */
const FAILS = 3;

const STORE_Y = 446;
const PEOPLE = [230, 540, 850];
const PEOPLE_Y = 1090;

export const Store: React.FC = () => {
  const time = useSeconds();
  const users = progress(time, USERS, USERS + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        {PEOPLE.map((x, i) => {
          const blocked = progress(
            time,
            FAILS + 0.15 + i * 0.2,
            FAILS + 0.4 + i * 0.2,
          );
          const door = {
            x: 540 + (x - 540) * 0.7,
            y: STORE_Y + STORE.height,
          };
          return (
            <g key={x} opacity={users}>
              <Connection
                from={{ x, y: PEOPLE_Y - 80 }}
                to={door}
                active={1 - blocked}
              />
              <Person x={x} y={PEOPLE_Y} scale={1.6} fill={COLORS.text} />
              <g
                transform={`translate(${(x + door.x) / 2} ${(PEOPLE_Y - 80 + door.y) / 2}) scale(${blocked})`}
              >
                <circle r={30} fill={COLORS.warning} />
                <path
                  d="M -11 -11 L 11 11 M 11 -11 L -11 11"
                  stroke={COLORS.background}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
              </g>
            </g>
          );
        })}
        <g opacity={progress(time, 0.2, 0.5)}>
          <StoreCheckout y={STORE_Y} time={time} pay={PAY} fails={FAILS} />
        </g>
        <text
          x={540}
          y={1222}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={40}
          fill={COLORS.text}
          opacity={progress(time, FAILS + 0.6, FAILS + 0.9)}
        >
          Compras sin completar · Ejemplo simulado
        </text>
      </Canvas>
      <SceneTitle>Tienda virtual</SceneTitle>
    </AbsoluteFill>
  );
};
