import { AbsoluteFill } from "remotion";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { SceneTitle } from "../../../components/SceneTitle";
import { GateView } from "../GateView";

export const SecurityGate: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        <GateView time={time} />
      </Canvas>
      <SceneTitle>Security Gate</SceneTitle>
    </AbsoluteFill>
  );
};
