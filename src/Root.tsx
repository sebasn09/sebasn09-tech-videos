import { Composition } from "remotion";
import { Episode as Ep01 } from "./episodes/ep01-deployments/Episode";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Ep01-Deployments"
      component={Ep01}
      durationInFrames={1526}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
