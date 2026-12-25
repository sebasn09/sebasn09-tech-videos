import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress, pulse } from "../../../components/motion";
import {
  layerPackets,
  networkPoints,
  NeuralNetwork,
  sampleWeight,
} from "../../../components/NeuralNetwork";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow } from "../../../components/TrafficFlow";
import { decimal, LAYERS } from "../model";
import { Note } from "../Note";

/** "capas ocultas" */
const HIDDEN = 0.5;
/** "procesan esos datos" and later: signals cross the network. */
const RUNS = [1.7, 3.4, 5.1];
const STEP = 0.45;
/** "conexiones con diferentes pesos" */
const WEIGHTS = 3.3;
/** "funciones de activación" */
const ACTIVATION = 4.85;

const POINTS = networkPoints({
  layers: LAYERS,
  left: 130,
  right: 950,
  centerY: 664,
  gap: 90,
});
const CARD = { y: 896, width: 450, height: 292 };
/** Two inputs of one neuron: 1.0 x 0.8 + 0.5 x 0.2 = 0.9. */
const TERMS = [
  { value: 1, weight: 0.8 },
  { value: 0.5, weight: 0.2 },
];
const SUM = TERMS.reduce((sum, { value, weight }) => sum + value * weight, 0);
const relu = (x: number) => Math.max(0, x);

/** ReLU with a point that goes from a negative sum to the one of the card. */
const Relu: React.FC<{ readonly time: number }> = ({ time }) => {
  const origin = { x: 205, y: 226 };
  const unit = 128;
  const x = interpolate(time, [ACTIVATION + 0.2, ACTIVATION + 1.3], [-1, SUM], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const at = (value: number) => ({
    x: origin.x + value * unit,
    y: origin.y - relu(value) * unit,
  });
  const dot = at(x);
  const end = at(1.15);
  return (
    <g>
      <path
        d={`M 40 ${origin.y} H 410 M ${origin.x} 80 V 250`}
        stroke={COLORS.muted}
        strokeWidth={3}
      />
      <path
        d={`M 60 ${origin.y} H ${origin.x} L ${end.x} ${end.y}`}
        fill="none"
        stroke={COLORS.text}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${dot.x} ${origin.y} V ${dot.y}`}
        stroke={COLORS.brand}
        strokeWidth={5}
        strokeDasharray="8 8"
      />
      <circle cx={dot.x} cy={dot.y} r={16} fill={COLORS.brand} />
      <text
        x={36}
        y={112}
        fontFamily={FONTS.sans}
        fontWeight={500}
        fontSize={34}
        fill={COLORS.stable}
      >
        Salida
      </text>
      <text
        x={36}
        y={164}
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={46}
        fill={COLORS.text}
      >
        {x < 0 ? "0" : decimal(relu(x))}
      </text>
    </g>
  );
};

export const HiddenLayers: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const weighted = progress(time, WEIGHTS, WEIGHTS + 0.9);
  const activation = progress(time, ACTIVATION, ACTIVATION + 0.3);
  const packets = RUNS.flatMap((run) =>
    POINTS.slice(0, -1).flatMap((_, layer) =>
      layerPackets(POINTS, {
        layer,
        start: (run + layer * STEP) * fps,
        duration: STEP * fps,
        color: COLORS.brand,
        minWeight: 0.6,
      }),
    ),
  );
  const title = {
    x: 28,
    y: 52,
    fontFamily: FONTS.sans,
    fontWeight: 700,
    fontSize: 38,
    fill: COLORS.text,
  };
  return (
    <AbsoluteFill>
      <Canvas>
        <rect
          x={POINTS[1][0].x - 80}
          y={460}
          width={POINTS[2][0].x - POINTS[1][0].x + 160}
          height={408}
          rx={28}
          fill={COLORS.surface}
          stroke={COLORS.brand}
          strokeWidth={4}
          opacity={progress(time, HIDDEN, HIDDEN + 0.4)}
        />
        <NeuralNetwork
          points={POINTS}
          radius={32}
          node={({ layer, index }) => ({
            activation:
              Math.max(
                ...RUNS.map((run) =>
                  pulse(time, run + layer * STEP - 0.1, 0.8),
                ),
                // Not every neuron answers with the same strength.
              ) * mix(0.35, 1, sampleWeight({ layer, from: index, to: 7 })),
          })}
          edge={(ref) => ({ weight: mix(0.4, sampleWeight(ref), weighted) })}
        >
          <TrafficFlow packets={packets} />
        </NeuralNetwork>
        <g
          transform={`translate(75 ${CARD.y})`}
          opacity={progress(time, WEIGHTS, WEIGHTS + 0.3)}
        >
          <rect
            width={CARD.width}
            height={CARD.height}
            rx={20}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={3}
          />
          <text {...title}>Dato × peso</text>
          {TERMS.map(({ value, weight }, i) => (
            <g
              key={weight}
              transform={`translate(0 ${112 + i * 56})`}
              opacity={progress(
                time,
                WEIGHTS + 0.2 + i * 0.3,
                WEIGHTS + 0.4 + i * 0.3,
              )}
            >
              <text
                x={28}
                fontFamily={FONTS.mono}
                fontWeight={500}
                fontSize={42}
                fill={COLORS.text}
              >
                {`${decimal(value)} × ${decimal(weight)}`}
              </text>
              <path
                d="M 290 -14 H 415"
                stroke={COLORS.text}
                strokeWidth={1.5 + 14 * weight}
                strokeLinecap="round"
                opacity={0.3 + 0.7 * weight}
              />
            </g>
          ))}
          <g opacity={progress(time, WEIGHTS + 0.95, WEIGHTS + 1.2)}>
            <path d="M 28 194 H 422" stroke={COLORS.muted} strokeWidth={3} />
            <text
              x={28}
              y={252}
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={42}
              fill={COLORS.text}
            >
              Suma
              <tspan dx={18} fontFamily={FONTS.mono}>
                {`= ${decimal(SUM)}`}
              </tspan>
            </text>
          </g>
        </g>
        <g transform={`translate(555 ${CARD.y})`} opacity={activation}>
          <rect
            width={CARD.width}
            height={CARD.height}
            rx={20}
            fill={COLORS.surface}
            stroke={COLORS.brand}
            strokeWidth={4}
          />
          <text {...title}>Activación: ReLU</text>
          <Relu time={time} />
        </g>
        <Note
          y={1240}
          quiet
          fontSize={38}
          opacity={progress(time, WEIGHTS + 0.2, WEIGHTS + 0.5) - activation}
        >
          Más grosor y brillo: más peso
        </Note>
        <Note y={1240} quiet fontSize={38} opacity={activation}>
          Si la suma es negativa, ReLU devuelve 0
        </Note>
      </Canvas>
      <SceneTitle>Capas ocultas</SceneTitle>
    </AbsoluteFill>
  );
};
