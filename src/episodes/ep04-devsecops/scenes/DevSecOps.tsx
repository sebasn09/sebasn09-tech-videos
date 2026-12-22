import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Lifecycle } from "../../../components/Lifecycle";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Shield } from "../../../components/Shield";

/** "la seguridad" */
const SECURITY = 2.45;
/** "durante todo el ciclo" */
const SPREAD = 3.1;
const CENTER = { x: 540, y: 772 };

/** Security is not another stage: it joins all of them. */
export const DevSecOps: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        <Shield
          {...CENTER}
          scale={1.7}
          progress={progress(time, SECURITY, SECURITY + 0.35)}
        />
        <Lifecycle
          y={480}
          cardHeight={180}
          rowGap={220}
          drawn={progress(time, 0.25, 2, (t) => t)}
          shields={[0, 1, 2, 3, 4, 5].map((i) =>
            progress(time, SPREAD + i * 0.2, SPREAD + 0.55 + i * 0.2),
          )}
          origin={CENTER}
          icons
        />
        <text
          x={540}
          y={1175}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={42}
          fill={COLORS.stable}
          opacity={progress(time, 0.6, 0.9)}
        >
          Desarrollo
          <tspan fill={COLORS.muted}> + </tspan>
          <tspan fill={COLORS.text}>Seguridad</tspan>
          <tspan fill={COLORS.muted}> + </tspan>
          Operaciones
        </text>
      </Canvas>
      <SceneTitle delay={0.15}>DevSecOps</SceneTitle>
    </AbsoluteFill>
  );
};
