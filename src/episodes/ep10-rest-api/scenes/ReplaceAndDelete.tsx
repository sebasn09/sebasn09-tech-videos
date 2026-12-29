import { AbsoluteFill } from "remotion";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { SceneTitle } from "../../../components/SceneTitle";
import { EXCHANGES } from "../api";
import { ExchangeView } from "../ExchangeView";

/** PUT is said at 4.9, and "para eliminarla, DELETE" from 6.2 to 7.9. */
const REPLACE = { request: 0.3, send: 3.4, respond: 3.8, update: 4.2 };
const DELETE_AT = 5.75;
const REMOVE = { request: 5.85, send: 6.7, respond: 6.95, update: 7.1 };

/** Order 104 is replaced as a whole and then removed. */
export const ReplaceAndDelete: React.FC = () => {
  const time = useSeconds();
  const removing = time >= DELETE_AT;
  return (
    <AbsoluteFill>
      <Canvas>
        <ExchangeView
          time={time}
          exchange={removing ? EXCHANGES.remove : EXCHANGES.replace}
          times={removing ? REMOVE : { ...REPLACE, clear: DELETE_AT - 0.2 }}
          requestNote={removing ? "Solicitud" : "Reemplazo completo"}
        />
      </Canvas>
      {removing ? (
        <SceneTitle key="delete" delay={DELETE_AT}>
          DELETE: eliminar
        </SceneTitle>
      ) : (
        <SceneTitle key="put">PUT: reemplazar</SceneTitle>
      )}
    </AbsoluteFill>
  );
};
