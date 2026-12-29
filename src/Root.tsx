import { Composition } from "remotion";
import { Episode as Ep01 } from "./episodes/ep01-deployments/Episode";
import { Episode as Ep02 } from "./episodes/ep02-testing-pyramid/Episode";
import { Episode as Ep03 } from "./episodes/ep03-git-workflow/Episode";
import { Episode as Ep04 } from "./episodes/ep04-devsecops/Episode";
import { Episode as Ep05 } from "./episodes/ep05-kubernetes/Episode";
import { Episode as Ep06 } from "./episodes/ep06-neural-networks/Episode";
import { Episode as Ep07 } from "./episodes/ep07-observability/Episode";
import { Episode as Ep08 } from "./episodes/ep08-feature-flags/Episode";
import { Episode as Ep09 } from "./episodes/ep09-cloud-costs/Episode";
import { Episode as Ep10 } from "./episodes/ep10-rest-api/Episode";
import { Episode as Ep11 } from "./episodes/ep11-rag/Episode";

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
      <Composition
        id="Ep03-GitWorkflow"
        component={Ep03}
        durationInFrames={1644}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep04-DevSecOps"
        component={Ep04}
        durationInFrames={1736}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep05-Kubernetes"
        component={Ep05}
        durationInFrames={1656}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep06-NeuralNetworks"
        component={Ep06}
        durationInFrames={1672}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep07-Observability"
        component={Ep07}
        durationInFrames={1807}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep08-FeatureFlags"
        component={Ep08}
        durationInFrames={1658}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep09-CloudCosts"
        component={Ep09}
        durationInFrames={1823}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep10-RestApi"
        component={Ep10}
        durationInFrames={1968}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ep11-Rag"
        component={Ep11}
        durationInFrames={1898}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
