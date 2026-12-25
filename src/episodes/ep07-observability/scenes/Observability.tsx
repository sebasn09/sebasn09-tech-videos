import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { SignalIcon, SIGNALS } from "../signals";

const TEXT = {
  metrics: "Números que cambian",
  logs: "Eventos con detalle",
  traces: "Camino de una solicitud",
};
const CARD = { x: 75, y: 456, width: 930, height: 232, step: 258 };

export const Observability: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        {SIGNALS.map(({ kind, name }, i) => {
          const at = 0.25 + i * 0.25;
          const shown = progress(time, at, at + 0.3);
          return (
            <g
              key={kind}
              transform={`translate(${CARD.x + 60 * (1 - shown)} ${CARD.y + i * CARD.step})`}
              opacity={shown}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={28}
                fill={COLORS.surface}
                stroke={COLORS.stable}
                strokeWidth={4}
              />
              <SignalIcon kind={kind} x={148} y={CARD.height / 2} scale={1.8} />
              <text
                x={290}
                y={112}
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={76}
                letterSpacing={-2}
                fill={COLORS.text}
              >
                {name}
              </text>
              <text
                x={292}
                y={174}
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={44}
                fill={COLORS.stable}
              >
                {TEXT[kind]}
              </text>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle fontSize={96} delay={0.1}>
        Observabilidad
      </SceneTitle>
    </AbsoluteFill>
  );
};
