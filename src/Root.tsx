import { Composition } from "remotion";
import { Episode as Ep01 } from "./episodes/ep01-deployments/Episode";
import { Episode as Ep02 } from "./episodes/ep02-testing-pyramid/Episode";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01-Deployments"
        component={Ep01}
        durationInFrames={1526}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep02-TestingPyramid"
        component={Ep02}
        durationInFrames={1609}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
