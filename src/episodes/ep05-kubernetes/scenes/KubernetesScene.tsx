import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import {
  ClusterFrame,
  ContainerBox,
  HELPER_COLOR,
  POD,
  PodCard,
  podPosition,
} from "../../../components/Kubernetes";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";

const NODES_Y = 516;
/** "administrar aplicaciones" */
const NODES = 1.7;
/** "pods" */
const PODS = 4.95;
/** "contienen" */
const ZOOM = 6.1;
/** "uno" and "varios contenedores" */
const ONE = 6.8;
const MANY = 7.45;

const LEVELS = [
  { name: "Clúster", at: 0.5 },
  { name: "Nodos", at: NODES },
  { name: "Pods", at: PODS },
  { name: "Contenedores", at: ONE },
];
const LEVEL_X = [75, 285, 475, 645];
const LEVEL_WIDTH = [180, 160, 140, 360];

const DETAIL = { y: 1010, width: 440, height: 220 };

/** A pod seen from close, with its containers. */
const PodDetail: React.FC<{
  x: number;
  title: string;
  progress: number;
  children: React.ReactNode;
}> = ({ x, title, progress: shown, children }) => (
  <g transform={`translate(${x} ${DETAIL.y})`} opacity={shown}>
    <rect
      width={DETAIL.width}
      height={DETAIL.height}
      rx={44}
      fill={COLORS.background}
      stroke={COLORS.text}
      strokeWidth={5}
    />
    <text
      x={DETAIL.width / 2}
      y={62}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={40}
      fill={COLORS.text}
    >
      {title}
    </text>
    {children}
  </g>
);

/** Cluster, nodes, pods and containers, one level inside the other. */
export const KubernetesScene: React.FC = () => {
  const time = useSeconds();
  const level = LEVELS.filter(({ at }) => time >= at).length - 1;
  const zoom = progress(time, ZOOM, ZOOM + 0.35);
  const first = podPosition(NODES_Y, 0);
  const second = podPosition(NODES_Y, 2);
  const nodes = [0, 1, 2].map((i) =>
    progress(time, NODES + i * 0.3, NODES + 0.35 + i * 0.3),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        <ClusterFrame
          y={446}
          height={446}
          nodesY={NODES_Y}
          progress={progress(time, 0.45, 0.85)}
          nodesProgress={[nodes[0], nodes[1], nodes[2]]}
        >
          {[0, 1, 2, 3].map((i) => (
            <PodCard
              key={i}
              {...podPosition(NODES_Y, i % 3, i === 3 ? 1 : 0)}
              name={`pod ${i + 1}`}
              helper={i === 2}
              progress={progress(time, PODS + i * 0.15, PODS + 0.3 + i * 0.15)}
            />
          ))}
        </ClusterFrame>
        {LEVELS.map(({ name, at }, i) => (
          <g
            key={name}
            transform={`translate(${LEVEL_X[i]} 912)`}
            opacity={progress(time, at, at + 0.3)}
          >
            <rect
              width={LEVEL_WIDTH[i]}
              height={66}
              rx={33}
              fill={i === level ? COLORS.brand : COLORS.surface}
              stroke={i === level ? COLORS.brand : COLORS.line}
              strokeWidth={3}
            />
            <text
              x={LEVEL_WIDTH[i] / 2}
              y={46}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={38}
              fill={COLORS.text}
            >
              {name}
            </text>
            {i > 0 ? (
              <path
                d="M -20 22 l 11 11 l -11 11"
                fill="none"
                stroke={COLORS.muted}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </g>
        ))}
        {/* The two pods that are seen from close. */}
        {[first, second].map(({ x, y }, i) => (
          <rect
            key={x}
            x={x - 6}
            y={y - 6}
            width={POD.width + 12}
            height={POD.height + 12}
            rx={42}
            fill="none"
            stroke={COLORS.brand}
            strokeWidth={6}
            opacity={i === 0 ? zoom : progress(time, MANY - 0.2, MANY + 0.1)}
          />
        ))}
        <PodDetail x={75} title="Pod 1" progress={zoom}>
          <g opacity={progress(time, ONE, ONE + 0.25)}>
            <ContainerBox
              x={70}
              y={94}
              width={300}
              height={88}
              label="tienda"
              fontSize={40}
            />
          </g>
        </PodDetail>
        <PodDetail
          x={565}
          title="Pod 3"
          progress={progress(time, MANY - 0.2, MANY + 0.1)}
        >
          <g opacity={progress(time, MANY, MANY + 0.25)}>
            <ContainerBox
              x={28}
              y={94}
              width={186}
              height={88}
              label="tienda"
              fontSize={36}
            />
          </g>
          <g opacity={progress(time, MANY + 0.25, MANY + 0.5)}>
            <ContainerBox
              x={226}
              y={94}
              width={186}
              height={88}
              label="auxiliar"
              fontSize={34}
              color={HELPER_COLOR}
            />
          </g>
        </PodDetail>
      </Canvas>
      <SceneTitle>Kubernetes</SceneTitle>
    </AbsoluteFill>
  );
};
