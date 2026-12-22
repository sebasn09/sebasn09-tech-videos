import { AbsoluteFill, useVideoConfig } from "remotion";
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
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Users } from "../../../components/Users";
import { Note } from "../Note";
import { SERVICE, ServiceCard } from "../ServiceCard";

/** "Los servicios" */
const SERVICE_IN = 0.6;
/** "puntos de acceso estables" */
const STABLE = 2.1;
/** "distribuir el tráfico" */
const TRAFFIC = 4.35;
/** "diferentes instancias" */
const NOT_READY = 6;

const USERS = { x: 540, y: 478 };
const SERVICE_Y = 620;
const NODES_Y = 796;
const PODS = ["tienda-a1", "tienda-b2", "tienda-c3"];

export const Services: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const service = progress(time, SERVICE_IN, SERVICE_IN + 0.35);
  const entry = { x: 540, y: SERVICE_Y };
  const exit = { x: 540, y: SERVICE_Y + SERVICE.height };
  const doors = PODS.map((_, i) => {
    const { x, y } = podPosition(NODES_Y, i);
    return { x: x + POD.width / 2, y };
  });
  // Each request enters through the Service and reaches one of the pods.
  const packets: Packet[] = Array.from({ length: 24 }, (_, n) => {
    const start = (STABLE + 0.3 + n * 0.24) * fps;
    const inside = start + 0.4 * fps;
    const request: Packet = {
      id: `in-${n}`,
      from: { x: USERS.x, y: USERS.y + 40 },
      to: entry,
      start,
      duration: 0.35 * fps,
      color: COLORS.brand,
    };
    return inside < TRAFFIC * fps
      ? [request]
      : [
          request,
          {
            ...request,
            id: `out-${n}`,
            from: exit,
            to: doors[n % 3],
            start: inside,
            duration: 0.5 * fps,
          },
        ];
  }).flat();
  return (
    <AbsoluteFill>
      <Canvas>
        <Users center={USERS} />
        <ClusterFrame
          y={570}
          height={620}
          nodesY={NODES_Y}
          progress={progress(time, 0.2, 0.5)}
        />
        <g opacity={service}>
          <Connection from={{ x: USERS.x, y: USERS.y + 40 }} to={entry} />
        </g>
        {doors.map((door, i) => (
          <Connection
            key={i}
            from={exit}
            to={door}
            active={progress(time, TRAFFIC - 0.4, TRAFFIC)}
          />
        ))}
        {PODS.map((name, i) => (
          <PodCard key={name} {...podPosition(NODES_Y, i)} name={name} />
        ))}
        <PodCard
          {...podPosition(NODES_Y, 2, 1)}
          name="tienda-d4"
          ready={0}
          progress={progress(time, NOT_READY - 0.4, NOT_READY)}
        />
        <TrafficFlow packets={packets} />
        <ServiceCard
          y={SERVICE_Y}
          progress={service}
          active={pulse(time, STABLE, 0.9)}
        />
        <Note
          opacity={
            progress(time, STABLE + 0.2, STABLE + 0.5) *
            (1 - progress(time, NOT_READY - 0.3, NOT_READY - 0.1))
          }
        >
          Un acceso estable, aunque cambien los pods
        </Note>
        <Note opacity={progress(time, NOT_READY, NOT_READY + 0.25)}>
          Solo reciben tráfico los pods listos
        </Note>
      </Canvas>
      <SceneTitle>Services</SceneTitle>
    </AbsoluteFill>
  );
};
