import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { StackNode, type StackKind } from "../../../components/StackNode";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { PyramidFocus } from "../PyramidFocus";

/** Seconds from the start of the scene. */
const FOCUS_ENDS = 3;
const NODES_ENTER = 3.4; // "Comprueban que diferentes componentes"
const REQUEST = 4.5;
const HOP = 0.55;
const WORK = 0.3;
const APIS = 6; // "APIs"
const DATABASES = 8.1; // "bases de datos"
const CHECKS = [9.5, 10.1]; // "correctamente entre sí"

const NODE = { x: 220, width: 640, height: 170 };
const ROWS = [460, 760, 1060];
const REQUEST_X = 400;
const RESPONSE_X = 680;

/** Order in which one request crosses the system and comes back. */
const createHops = (start: number) => {
  const step = HOP + WORK;
  return [
    { x: REQUEST_X, from: 0, to: 1, at: start },
    { x: REQUEST_X, from: 1, to: 2, at: start + step },
    { x: RESPONSE_X, from: 2, to: 1, at: start + step * 2 },
    { x: RESPONSE_X, from: 1, to: 0, at: start + step * 3 },
  ];
};

const FIRST = createHops(REQUEST);
const SAVED = FIRST[1].at + HOP;
const ANSWERED = FIRST[3].at + HOP;
/** The following requests overlap, now that the path is known. */
const LATER = [0, 1, 2, 3, 4, 5, 6].flatMap((i) =>
  createHops(ANSWERED + 0.1 + i * 0.45),
);

const linkEnds = (x: number, from: number, to: number) => ({
  from: { x, y: from < to ? ROWS[from] + NODE.height : ROWS[from] },
  to: { x, y: from < to ? ROWS[to] : ROWS[to] + NODE.height },
});

const NODES: { kind: StackKind; name: string }[] = [
  { kind: "api", name: "API" },
  { kind: "logic", name: "Lógica de negocio" },
  { kind: "database", name: "Base de datos" },
];

export const IntegrationTests: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const packets: Packet[] = [...FIRST, ...LATER].map((hop, i) => ({
    id: `hop-${i}`,
    ...linkEnds(hop.x, hop.from, hop.to),
    start: hop.at * fps,
    duration: HOP * fps,
    color: hop.x === REQUEST_X ? COLORS.brand : COLORS.text,
  }));
  const details = [
    time < REQUEST - 0.4
      ? undefined
      : time < ANSWERED
        ? "POST /pedidos"
        : "201 Created",
    time < FIRST[0].at + HOP
      ? undefined
      : time < FIRST[2].at + HOP
        ? "validar pedido"
        : "pedido válido",
    time < SAVED ? undefined : "1 pedido guardado",
  ];
  const active = [
    Math.max(
      pulse(time, REQUEST - 0.35, 0.7),
      pulse(time, ANSWERED, 0.7),
      pulse(time, APIS, 1.2),
    ),
    Math.max(
      pulse(time, FIRST[0].at + HOP, 0.7),
      pulse(time, FIRST[2].at + HOP, 0.7),
    ),
    Math.max(pulse(time, SAVED, 0.8), pulse(time, DATABASES, 1.2)),
  ];
  const shown = NODES.map((_, i) =>
    progress(time, NODES_ENTER + i * 0.25, NODES_ENTER + i * 0.25 + 0.4),
  );

  return (
    <AbsoluteFill>
      <Canvas>
        <PyramidFocus level={1} lightsAt={0.6} leavesAt={FOCUS_ENDS} />
        {[0, 1].map((i) => (
          <g key={i} opacity={shown[i + 1]}>
            <Connection
              {...linkEnds(REQUEST_X, i, i + 1)}
              color={COLORS.brand}
            />
            <Connection {...linkEnds(RESPONSE_X, i + 1, i)} />
          </g>
        ))}
        <TrafficFlow packets={packets} />
        {NODES.map((node, i) => (
          <g
            key={node.kind}
            opacity={shown[i]}
            transform={`translate(${(1 - shown[i]) * (i % 2 ? 90 : -90)} 0)`}
          >
            <StackNode
              {...NODE}
              {...node}
              y={ROWS[i]}
              detail={details[i]}
              active={active[i]}
            />
          </g>
        ))}
        {CHECKS.map((at, i) => (
          <CheckBadge
            key={at}
            x={540}
            y={ROWS[i] + NODE.height + 65}
            progress={progress(time, at, at + 0.35)}
          />
        ))}
      </Canvas>
      <SceneTitle delay={FOCUS_ENDS + 0.35} fontSize={76}>
        Pruebas de integración
      </SceneTitle>
    </AbsoluteFill>
  );
};
