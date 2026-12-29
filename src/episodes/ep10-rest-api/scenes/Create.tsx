import { AbsoluteFill } from "remotion";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { SceneTitle } from "../../../components/SceneTitle";
import { EXCHANGES } from "../api";
import { ExchangeView } from "../ExchangeView";

/** POST is said at 2.7, with the order already in the application. */
const TIMES = { request: 0.25, send: 1.75, respond: 2.1, update: 2.4 };

export const Create: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        <ExchangeView
          time={time}
          exchange={EXCHANGES.create}
          times={TIMES}
          requestNote="Cuerpo JSON"
        />
      </Canvas>
      <SceneTitle>POST: crear</SceneTitle>
    </AbsoluteFill>
  );
};
