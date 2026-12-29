import { AbsoluteFill } from "remotion";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { SceneTitle } from "../../../components/SceneTitle";
import { EXCHANGES } from "../api";
import { ExchangeView } from "../ExchangeView";

/** It reaches the server during "una solicitud GET". */
const TIMES = { request: 2.1, send: 4.85, respond: 5.25, update: 5.6 };

export const Consult: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        <ExchangeView
          time={time}
          exchange={EXCHANGES.list}
          times={TIMES}
          requestNote="Solicitud"
          loading
        />
      </Canvas>
      <SceneTitle>GET: consultar</SceneTitle>
    </AbsoluteFill>
  );
};
