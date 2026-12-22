import { AbsoluteFill, interpolate } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import {
  ClusterFrame,
  PodCard,
  podPosition,
} from "../../../components/Kubernetes";
import { MetricChart } from "../../../components/MetricChart";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Note } from "../Note";

/** "aumenta la demanda" */
const DEMAND = 0.8;
/** "el autoescalado" */
const HPA = 2.15;
/** "incrementar automáticamente" */
const SCALE = 3.65;
/** New pods, ready one after the other. */
const NEW_PODS = [
  { name: "tienda-d4", node: 0, at: 4 },
  { name: "tienda-e5", node: 1, at: 4.5 },
];

const TARGET = 0.6;
/** Leaves room for the label above the line. */
const SCALE_Y = 0.66;
const NODES_Y = 786;
const PANEL = { x: 555, y: 446, width: 450, height: 250 };

/**
 * Average CPU of the pods. With three replicas at 95 % and a 60 % target, the
 * HPA asks for ceil(3 x 95 / 60) = 5, which leaves them at 57 %.
 */
const cpu = (time: number) =>
  interpolate(
    time,
    [0, DEMAND, 2, 4.8, 5.4, 6],
    [0.45, 0.47, 0.95, 0.95, 0.68, 0.57],
    clamp,
  );

export const Autoscaling: React.FC = () => {
  const time = useSeconds();
  const hpa = progress(time, HPA, HPA + 0.3);
  const scaled = time >= SCALE;
  const text = { fontFamily: FONTS.sans, fill: COLORS.text };
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          <MetricChart
            x={75}
            y={PANEL.y}
            width={460}
            height={PANEL.height}
            label={`CPU media: ${Math.round(cpu(time) * 100)} %`}
            value={(t) => cpu(t) * SCALE_Y}
            threshold={TARGET * SCALE_Y}
            range={[0, 6.6]}
            now={time}
            limitColor={COLORS.brand}
          />
          <text
            {...text}
            x={515}
            y={PANEL.y + PANEL.height * (1 - TARGET * SCALE_Y) + 38}
            textAnchor="end"
            fontWeight={500}
            fontSize={30}
          >
            objetivo: 60 %
          </text>
        </g>
        <g
          opacity={0.25 + 0.75 * hpa}
          transform={`translate(${PANEL.x} ${PANEL.y})`}
        >
          <rect
            width={PANEL.width}
            height={PANEL.height}
            rx={20}
            fill={COLORS.surface}
            stroke={hpa > 0.5 ? COLORS.brand : COLORS.line}
            strokeWidth={4 + 3 * pulse(time, HPA, 0.8)}
          />
          <text {...text} x={28} y={62} fontWeight={800} fontSize={52}>
            HPA
          </text>
          <text
            {...text}
            x={28}
            y={106}
            fontWeight={500}
            fontSize={31}
            fill={COLORS.stable}
          >
            Horizontal Pod Autoscaler
          </text>
          <text {...text} x={28} y={172} fontWeight={700} fontSize={42}>
            Réplicas:
            <tspan dx={14} fontFamily={FONTS.mono}>
              {scaled ? "3 → 5" : "3"}
            </tspan>
          </text>
          <text
            {...text}
            x={28}
            y={222}
            fontWeight={500}
            fontSize={32}
            fill={COLORS.stable}
          >
            mín. 3 · máx. 6
          </text>
        </g>
        <ClusterFrame
          y={716}
          height={456}
          nodesY={NODES_Y}
          progress={progress(time, 0.2, 0.5)}
        >
          {["tienda-a1", "tienda-b2", "tienda-c3"].map((name, i) => (
            <PodCard key={name} {...podPosition(NODES_Y, i)} name={name} />
          ))}
          {NEW_PODS.map(({ name, node, at }) => (
            <PodCard
              key={name}
              {...podPosition(NODES_Y, node, 1)}
              name={name}
              progress={progress(time, at, at + 0.35)}
              ready={progress(time, at + 0.5, at + 0.8)}
            />
          ))}
        </ClusterFrame>
        <Note opacity={progress(time, 0.4, 0.7)} quiet fontSize={37}>
          Valores ilustrativos · El HPA requiere configuración
        </Note>
      </Canvas>
      <SceneTitle>Autoescalado</SceneTitle>
    </AbsoluteFill>
  );
};
