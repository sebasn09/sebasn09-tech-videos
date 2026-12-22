import { AbsoluteFill, Interactive, useVideoConfig } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import {
  ClusterFrame,
  POD,
  PodCard,
  podPosition,
} from "../../../components/Kubernetes";
import { progress } from "../../../components/motion";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Users } from "../../../components/Users";
import { Note } from "../Note";
import { SERVICE, ServiceCard } from "../ServiceCard";

/** Seconds from the start of the scene. */
const TRAFFIC = 1.2;
const LEAVES = 4.25; // the logo grows right after

const USERS = { x: 540, y: 480 };
const SERVICE_Y = 640;
const NODES_Y = 976;
/** Names are too small here: half of a node for each pod. */
const SMALL = { width: 124, gap: 8 };
/** "escalables": two more replicas. */
const PODS = [
  { node: 0, half: 1, at: 0.4 },
  { node: 1, half: 1, at: 0.5 },
  { node: 2, half: 1, at: 0.6 },
  { node: 0, half: 0, at: 3.85 },
  { node: 1, half: 0, at: 4.05 },
];

/** The whole architecture, which stays below the logo. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const top = 1 - progress(time, LEAVES, LEAVES + 0.35);
  const position = (node: number, half: number) => {
    const { x, y } = podPosition(NODES_Y, node);
    const left = x + (POD.width - 2 * SMALL.width - SMALL.gap) / 2;
    return { x: left + half * (SMALL.width + SMALL.gap), y };
  };
  const exit = { x: 540, y: SERVICE_Y + SERVICE.height };
  const doors = [0, 1, 2].map((node) => {
    const { x, y } = position(node, 1);
    return { x: x + SMALL.width / 2, y };
  });
  const packets: Packet[] = Array.from({ length: 12 }, (_, n) => {
    const start = (TRAFFIC + n * 0.22) * fps;
    const from = { x: USERS.x, y: USERS.y + 42 };
    const common = { color: COLORS.brand };
    return [
      {
        ...common,
        id: `in-${n}`,
        from,
        to: { x: 540, y: SERVICE_Y },
        start,
        duration: 0.35 * fps,
      },
      {
        ...common,
        id: `out-${n}`,
        from: exit,
        to: doors[n % 3],
        start: start + 0.4 * fps,
        duration: 0.5 * fps,
      },
    ];
  }).flat();
  return (
    <AbsoluteFill>
      <Canvas>
        <ClusterFrame
          y={912}
          height={280}
          nodesY={NODES_Y}
          slots={1}
          progress={progress(time, 0.1, 0.4)}
        />
        <g opacity={top}>
          <Users center={USERS} />
          <Connection
            from={{ x: USERS.x, y: USERS.y + 42 }}
            to={{ x: 540, y: SERVICE_Y }}
          />
          {doors.map((door, i) => (
            <Connection
              key={i}
              from={exit}
              to={door}
              active={progress(time, 0.6, 0.9)}
            />
          ))}
        </g>
        {PODS.map(({ node, half, at }) => (
          <PodCard
            key={at}
            {...position(node, half)}
            width={SMALL.width}
            name="pod"
            progress={progress(time, at, at + 0.35)}
          />
        ))}
        <g opacity={top}>
          <TrafficFlow packets={packets} />
          <ServiceCard y={SERVICE_Y} progress={progress(time, 0.3, 0.6)} />
        </g>
        <Note opacity={progress(time, 2.4, 2.7)} quiet y={1240} fontSize={38}>
          Con réplicas y una configuración adecuada
        </Note>
      </Canvas>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 815,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: progress(time, 4.8, 5.1),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
