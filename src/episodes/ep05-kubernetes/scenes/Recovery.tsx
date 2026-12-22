import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import {
  ClusterFrame,
  PodCard,
  podPosition,
} from "../../../components/Kubernetes";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";

/** "falla" */
const LOST = 1.1;
/** "Kubernetes" */
const NOTICED = 1.95;
/** "reemplazarla" */
const REPLACE = 2.6;
/** "recuperar el estado deseado" */
const READY = 4.1;

const NODES_Y = 666;
const CASES = [
  { problem: "Falla un contenedor", answer: "se reinicia en su pod" },
  { problem: "Se pierde un pod", answer: "se crea otro pod" },
];

/** The controller replaces the pod: the new one is not the same pod. */
export const Recovery: React.FC = () => {
  const time = useSeconds();
  const lost = progress(time, LOST + 0.4, LOST + 0.7);
  const missing = time >= LOST + 0.4 && time < READY;
  const status =
    time >= READY
      ? "Estado deseado recuperado"
      : time >= REPLACE
        ? "Creando un pod nuevo"
        : time >= NOTICED
          ? "Falta una réplica"
          : "Vigila las réplicas";
  const text = { fontFamily: FONTS.sans, fill: COLORS.text };
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)} transform="translate(75 446)">
          <rect
            width={930}
            height={130}
            rx={24}
            fill={COLORS.surface}
            stroke={missing ? COLORS.warning : COLORS.brand}
            strokeWidth={4 + 3 * pulse(time, NOTICED, 0.7)}
          />
          <text {...text} x={32} y={58} fontWeight={800} fontSize={44}>
            Controlador
          </text>
          <text
            {...text}
            x={32}
            y={104}
            fontWeight={500}
            fontSize={35}
            fill={COLORS.stable}
          >
            {status}
          </text>
          <text
            {...text}
            x={820}
            y={58}
            textAnchor="end"
            fontWeight={500}
            fontSize={34}
            fill={COLORS.stable}
          >
            Réplicas
          </text>
          <text
            {...text}
            x={820}
            y={106}
            textAnchor="end"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={46}
            fill={missing ? COLORS.warning : COLORS.text}
          >
            {missing ? "2 de 3" : "3 de 3"}
          </text>
          <CheckBadge
            x={878}
            y={66}
            progress={progress(time, READY, READY + 0.4)}
          />
        </g>
        <ClusterFrame
          y={596}
          height={456}
          nodesY={NODES_Y}
          progress={progress(time, 0.2, 0.5)}
        >
          <PodCard {...podPosition(NODES_Y, 0)} name="tienda-a1" />
          <PodCard
            {...podPosition(NODES_Y, 1)}
            name={lost > 0.5 ? "perdido" : "tienda-b2"}
            alert={progress(time, LOST, LOST + 0.2) * (1 - lost)}
            lost={lost}
          />
          <PodCard {...podPosition(NODES_Y, 2)} name="tienda-c3" />
          <PodCard
            {...podPosition(NODES_Y, 2, 1)}
            name="tienda-d4"
            progress={progress(time, REPLACE, REPLACE + 0.4)}
            ready={progress(time, READY - 0.3, READY)}
          />
        </ClusterFrame>
        {CASES.map(({ problem, answer }, i) => {
          const lit = i === 1 ? progress(time, LOST + 0.4, LOST + 0.7) : 0;
          return (
            <g
              key={problem}
              transform={`translate(${75 + i * 475} 1076)`}
              opacity={progress(time, 0.4 + i * 0.15, 0.7 + i * 0.15)}
            >
              <rect
                width={455}
                height={150}
                rx={22}
                fill={COLORS.surface}
                stroke={lit > 0.5 ? COLORS.brand : COLORS.line}
                strokeWidth={5}
              />
              <text
                {...text}
                x={227}
                y={60}
                textAnchor="middle"
                fontWeight={700}
                fontSize={38}
              >
                {problem}
              </text>
              <text
                {...text}
                x={227}
                y={112}
                textAnchor="middle"
                fontWeight={500}
                fontSize={36}
                fill={lit > 0.5 ? COLORS.text : COLORS.stable}
              >
                {`→ ${answer}`}
              </text>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle>Recuperación</SceneTitle>
    </AbsoluteFill>
  );
};
