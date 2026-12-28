import { AbsoluteFill, interpolate } from "remotion";
import { COLORS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Architecture } from "../Architecture";
import { BillPanel } from "../BillPanel";
import {
  dollars,
  GROWTH,
  INITIAL,
  mixCosts,
  REQUESTS,
  RESOURCE_IDS,
  totalOf,
} from "../costs";
import { Note } from "../Note";

/** "aumenta el tráfico" */
const TRAFFIC = { start: 0.7, end: 1.6 };
/** "aumentar la infraestructura" */
const SERVERS = [2.9, 3.7] as const;

const trafficAt = (time: number) =>
  interpolate(time, [TRAFFIC.start, TRAFFIC.end], [0, 1], clamp);

export const Growth: React.FC = () => {
  const time = useSeconds();
  const added = SERVERS.map((at) => progress(time, at, at + 0.5)) as [
    number,
    number,
  ];
  // The rest of the resources grow together with the servers.
  const grown = (added[0] + added[1]) / 2;
  const costs = mixCosts(INITIAL, GROWTH, grown);
  const requests =
    REQUESTS.initial + (REQUESTS.growth - REQUESTS.initial) * trafficAt(time);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.15, 0.4)}>
          <Architecture
            y={428}
            shown={{ compute: 1, storage: 1, database: 1, network: 1 }}
            active={{
              compute: grown,
              storage: grown,
              database: grown,
              network: grown,
            }}
            extra={added}
            details={{
              ...Object.fromEntries(
                RESOURCE_IDS.map((id) => [id, dollars(costs[id])]),
              ),
              // Each server costs the same; the total is in the invoice.
              compute: dollars(INITIAL.compute),
            }}
            serversAt={(t) => 1 + SERVERS.filter((at) => t >= at + 0.5).length}
            intervalAt={(t) => 0.36 - 0.24 * trafficAt(t)}
          />
          <BillPanel
            y={1086}
            costs={costs}
            detail={`${Math.round(requests / 10) * 10} solicitudes por segundo`}
            color={
              totalOf(costs) > totalOf(INITIAL) ? COLORS.brand : COLORS.text
            }
          />
          <Note y={1280} opacity={1} quiet fontSize={32}>
            Datos simulados, en USD al mes
          </Note>
        </g>
      </Canvas>
      <SceneTitle fontSize={92}>Más tráfico</SceneTitle>
    </AbsoluteFill>
  );
};
