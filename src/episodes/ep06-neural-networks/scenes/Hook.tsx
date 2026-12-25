import { AbsoluteFill, Easing, useVideoConfig } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress, pulse } from "../../../components/motion";
import {
  layerPackets,
  networkPoints,
  NeuralNetwork,
  sampleWeight,
} from "../../../components/NeuralNetwork";
import { TrafficFlow } from "../../../components/TrafficFlow";

/** "¿Cómo" */
const FIRES = 0.15;
/** "una inteligencia" */
const EXPANDS = 0.85;
/** The view opens before the other neurons appear, to keep captions clear. */
const ZOOM = { start: 0.45, end: 1.1 };
/** "artificial" */
const SIGNAL = 1.6;

const POINTS = networkPoints({
  layers: [4, 6, 7, 6, 4],
  left: 120,
  right: 960,
  centerY: 835,
  gap: 118,
});
/** The neuron that starts everything, in the middle of the network. */
const CENTER = { layer: 2, index: 3 };

export const Hook: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const zoom = mix(
    3.4,
    1,
    progress(time, ZOOM.start, ZOOM.end, Easing.inOut(Easing.cubic)),
  );
  /** Layers next to the first neuron come before the outer ones. */
  const ring = (steps: number) =>
    progress(time, EXPANDS + steps * 0.28, EXPANDS + 0.4 + steps * 0.28);
  const signals = POINTS.slice(0, -1).flatMap((_, layer) =>
    layerPackets(POINTS, {
      layer,
      start: (SIGNAL + layer * 0.27) * fps,
      duration: 0.27 * fps,
      color: COLORS.brand,
      minWeight: 0.62,
    }),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        <g transform={`translate(540 835) scale(${zoom}) translate(-540 -835)`}>
          <NeuralNetwork
            points={POINTS}
            radius={32}
            node={({ layer, index }) => {
              const first = layer === CENTER.layer && index === CENTER.index;
              if (first) {
                return {
                  activation:
                    0.2 +
                    0.8 * progress(time, FIRES, FIRES + 0.35) -
                    0.25 * pulse(time, FIRES + 0.35, 0.4),
                };
              }
              const steps =
                layer === CENTER.layer
                  ? 1.6
                  : Math.abs(layer - CENTER.layer) - 0.1;
              return {
                shown: ring(steps),
                activation:
                  0.9 * pulse(time, SIGNAL + layer * 0.27 - 0.05, 0.75),
              };
            }}
            edge={({ layer, from, to }) => {
              const touches =
                (layer === CENTER.layer && from === CENTER.index) ||
                (layer + 1 === CENTER.layer && to === CENTER.index);
              const outward = layer >= CENTER.layer ? layer - 2 : 1 - layer;
              return {
                drawn: ring(touches ? 0 : outward + 1.4),
                fromEnd: layer < CENTER.layer,
                weight: touches
                  ? 0.75
                  : sampleWeight({ layer, from, to }) * 0.7,
                color: touches ? COLORS.brand : COLORS.stable,
              };
            }}
          >
            <TrafficFlow packets={signals} />
          </NeuralNetwork>
        </g>
      </Canvas>
    </AbsoluteFill>
  );
};
