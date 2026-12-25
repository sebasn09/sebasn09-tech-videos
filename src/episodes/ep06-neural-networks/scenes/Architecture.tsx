import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import {
  networkPoints,
  NeuralNetwork,
} from "../../../components/NeuralNetwork";
import { SceneTitle } from "../../../components/SceneTitle";
import { LAYERS } from "../model";
import { Note } from "../Note";

/** Neurons, one layer after the other: "una red neuronal está formada". */
const LAYER_AT = [0.4, 0.9, 1.4, 1.9];
/** "unidades de cálculo" */
const UNIT = 2.9;
/** "organizadas en capas" */
const ORGANIZED = 4.5;

const RADIUS = 42;
const POINTS = networkPoints({
  layers: LAYERS,
  left: 165,
  right: 915,
  centerY: 860,
  gap: 122,
});
const NEURON = { layer: 1, index: 0 };

const GROUPS = [
  { first: 0, last: 0, lines: ["Capa de", "entrada"], at: ORGANIZED },
  { first: 1, last: 2, lines: ["Capas", "ocultas"], at: ORGANIZED + 0.35 },
  { first: 3, last: 3, lines: ["Capa de", "salida"], at: ORGANIZED + 0.7 },
];

export const Architecture: React.FC = () => {
  const time = useSeconds();
  const unit =
    progress(time, UNIT, UNIT + 0.25) *
    (1 - progress(time, ORGANIZED - 0.2, ORGANIZED));
  return (
    <AbsoluteFill>
      <Canvas>
        {GROUPS.map(({ first, last, lines, at }) => {
          const left = POINTS[first][0].x - 95;
          const right = POINTS[last][0].x + 95;
          const hidden = first === 1;
          return (
            <g key={lines[1]} opacity={progress(time, at, at + 0.3)}>
              <rect
                x={left}
                y={556}
                width={right - left}
                height={608}
                rx={28}
                fill={COLORS.surface}
                stroke={hidden ? COLORS.brand : COLORS.muted}
                strokeWidth={4}
              />
              {lines.map((line, i) => (
                <text
                  key={line}
                  x={(left + right) / 2}
                  y={486 + i * 46}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={800}
                  fontSize={44}
                  fill={COLORS.text}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
        <NeuralNetwork
          points={POINTS}
          radius={RADIUS}
          node={({ layer, index }) => ({
            shown: progress(
              time,
              LAYER_AT[layer] + index * 0.07,
              LAYER_AT[layer] + 0.3 + index * 0.07,
            ),
            activation:
              layer === NEURON.layer && index === NEURON.index ? unit : 0,
          })}
          edge={({ layer }) => ({
            drawn: progress(
              time,
              LAYER_AT[layer + 1] + 0.15,
              LAYER_AT[layer + 1] + 0.65,
            ),
            weight: 0.45,
          })}
        />
        <Note opacity={unit} y={1232}>
          Cada neurona es una unidad de cálculo
        </Note>
        <Note
          opacity={progress(time, ORGANIZED + 0.7, ORGANIZED + 1)}
          quiet
          y={1232}
          fontSize={38}
        >
          Red simplificada para explicar la idea
        </Note>
      </Canvas>
      <SceneTitle>Red neuronal</SceneTitle>
    </AbsoluteFill>
  );
};
