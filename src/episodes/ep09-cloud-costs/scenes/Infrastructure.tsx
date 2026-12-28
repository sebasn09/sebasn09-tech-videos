import { AbsoluteFill } from "remotion";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Architecture } from "../Architecture";
import type { ResourceId } from "../costs";
import { Note } from "../Note";

/** Second in which the narration names each resource. */
const NAMED: Record<ResourceId, number> = {
  compute: 4.15,
  storage: 5.4,
  database: 6.8,
  network: 7.85,
};

export const Infrastructure: React.FC = () => {
  const time = useSeconds();
  const shown = (id: ResourceId) => progress(time, NAMED[id], NAMED[id] + 0.35);
  // Red only while it is the resource being named.
  const active = (id: ResourceId) =>
    shown(id) * (1 - progress(time, NAMED[id] + 1, NAMED[id] + 1.3));
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          <Architecture
            y={470}
            shown={{
              compute: shown("compute"),
              storage: shown("storage"),
              database: shown("database"),
              network: shown("network"),
            }}
            active={{
              compute: active("compute"),
              storage: active("storage"),
              database: active("database"),
              network: active("network"),
            }}
            intervalAt={(t) => (t > NAMED.network + 0.4 ? 0.4 : null)}
          />
        </g>
        <Note y={1186} opacity={progress(time, 0.6, 0.9)}>
          Una aplicación web, varios recursos
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Infraestructura</SceneTitle>
    </AbsoluteFill>
  );
};
