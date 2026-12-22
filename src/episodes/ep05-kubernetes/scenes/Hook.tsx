import { AbsoluteFill, Easing, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { BrowserWindow } from "../../../components/BrowserWindow";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { mix, progress, pulse } from "../../../components/motion";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Person } from "../../../components/Users";

/** "una aplicación" */
const APP = 1.25;
/** "llega a producción" */
const RISE = { start: 1.9, end: 2.6 };
/** "en la nube" */
const USERS = 2.75;

const WINDOW = { x: 335, width: 410, height: 210 };
const PEOPLE = [230, 540, 850];
const CLOUD_BOTTOM = 850;
const PEOPLE_Y = 1130;

export const Hook: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const rise = progress(time, RISE.start, RISE.end, Easing.inOut(Easing.cubic));
  const users = progress(time, USERS, USERS + 0.3);
  const live = progress(time, RISE.end, RISE.end + 0.2);
  const packets: Packet[] = PEOPLE.flatMap((x, i) =>
    [0, 1, 2].map((n) => ({
      id: `${i}-${n}`,
      from: { x, y: PEOPLE_Y - 75 },
      to: { x: 540 + (x - 540) * 0.5, y: CLOUD_BOTTOM },
      start: (USERS + 0.15 + n * 0.35 + i * 0.1) * fps,
      duration: 0.5 * fps,
      color: COLORS.brand,
    })),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        <path
          d="M 270 850 C 90 850 60 650 230 610 C 215 470 410 400 510 500 C 575 370 810 390 825 555 C 1000 545 1030 850 830 850 Z"
          fill={COLORS.surface}
          stroke={live > 0.5 ? COLORS.brand : COLORS.stable}
          strokeWidth={6}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - progress(time, 0, 0.9)}
          fillOpacity={progress(time, 0.5, 0.9)}
        />
        <text
          x={540}
          y={822}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={44}
          fill={COLORS.text}
          opacity={live}
        >
          Producción
        </text>
        <g opacity={progress(time, 0.35, 0.65)}>
          <BrowserWindow
            {...WINDOW}
            y={mix(970, 555, rise)}
            url="tienda.example"
            color={COLORS.text}
          >
            <rect
              x={28}
              y={24}
              width={120}
              height={96}
              rx={12}
              fill={COLORS.brand}
              opacity={0.7 + 0.3 * pulse(time, APP, 0.7)}
            />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x={172}
                y={30 + i * 34}
                width={[136, 110, 80][i]}
                height={14}
                rx={7}
                fill={COLORS.stable}
              />
            ))}
          </BrowserWindow>
        </g>
        {PEOPLE.map((x) => (
          <g key={x} opacity={users}>
            <Connection
              from={{ x, y: PEOPLE_Y - 75 }}
              to={{ x: 540 + (x - 540) * 0.5, y: CLOUD_BOTTOM }}
            />
            <Person x={x} y={PEOPLE_Y} scale={1.4} fill={COLORS.text} />
          </g>
        ))}
        <TrafficFlow packets={packets} />
      </Canvas>
    </AbsoluteFill>
  );
};
