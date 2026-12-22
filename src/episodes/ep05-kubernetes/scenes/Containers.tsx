import { AbsoluteFill, Easing } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { ContainerBox } from "../../../components/Kubernetes";
import { mix, progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Note } from "../Note";

/** "para ejecutarla" */
const RUN = 4.85;

const IMAGE = { x: 250, y: 610, width: 580, height: 300 };
/** What goes into the image, when the narration names it. */
const PIECES = [
  { name: "Aplicación", x: 75, at: 2.05, slot: 0, color: COLORS.brand },
  { name: "Librerías", x: 395, at: 3.5, slot: 1, color: COLORS.stable },
  { name: "Runtime", x: 715, at: 3.75, slot: 2, color: COLORS.stable },
];
const PIECE = { width: 290, height: 84, y: 460 };

/** The image is the package; the container is that package running. */
export const Containers: React.FC = () => {
  const time = useSeconds();
  const image = progress(time, 1.2, 1.5);
  const run = progress(time, RUN, RUN + 0.4);
  const sealed = progress(time, 4.3, 4.55);
  const text = { fontFamily: FONTS.sans, fill: COLORS.text };
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={image}>
          <rect
            {...IMAGE}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.text}
            strokeWidth={5}
            strokeDasharray={sealed > 0.5 ? undefined : "16 12"}
          />
          <text
            {...text}
            x={540}
            y={IMAGE.y + 272}
            textAnchor="middle"
            fontWeight={800}
            fontSize={46}
          >
            Imagen
          </text>
        </g>
        {/* In reverse, so the dependencies pass behind the application. */}
        {[...PIECES].reverse().map(({ name, x, at, slot, color }) => {
          const t = progress(time, at, at + 0.55, Easing.inOut(Easing.cubic));
          const inside = {
            x: slot === 0 ? 290 : 290 + (slot - 1) * 255,
            y: slot === 0 ? 636 : 738,
            width: slot === 0 ? 500 : 245,
          };
          const width = mix(PIECE.width, inside.width, t);
          return (
            <g
              key={name}
              transform={`translate(${mix(x, inside.x, t)} ${mix(PIECE.y, inside.y, t)})`}
              opacity={progress(time, 0.3 + slot * 0.12, 0.6 + slot * 0.12)}
            >
              <rect
                width={width}
                height={PIECE.height}
                rx={18}
                fill={COLORS.background}
                stroke={color}
                strokeWidth={4}
              />
              <text
                {...text}
                x={width / 2}
                y={56}
                textAnchor="middle"
                fontWeight={700}
                fontSize={40}
              >
                {name}
              </text>
            </g>
          );
        })}
        <g opacity={progress(time, RUN - 0.25, RUN)}>
          <path
            d="M 540 924 V 996 m -15 -17 l 15 17 l 15 -17"
            fill="none"
            stroke={COLORS.text}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text {...text} x={580} y={974} fontWeight={700} fontSize={38}>
            se ejecuta
          </text>
        </g>
        <g opacity={run}>
          <ContainerBox
            x={250}
            y={mix(970, 1014, run)}
            width={580}
            height={150}
            label="Contenedor"
            fontSize={52}
          />
          <circle
            cx={318}
            cy={1089}
            r={11 + 7 * pulse((time - RUN) % 0.7, 0, 0.7)}
            fill={COLORS.text}
          />
        </g>
        <Note opacity={progress(time, RUN + 0.3, RUN + 0.55)}>
          Imagen: el paquete · Contenedor: en marcha
        </Note>
      </Canvas>
      <SceneTitle delay={0.3}>Contenedores</SceneTitle>
    </AbsoluteFill>
  );
};
