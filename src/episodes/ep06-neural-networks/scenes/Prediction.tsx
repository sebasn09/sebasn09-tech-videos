import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import {
  layerPackets,
  networkPoints,
  NeuralNetwork,
  sampleWeight,
} from "../../../components/NeuralNetwork";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow } from "../../../components/TrafficFlow";
import { DigitImage } from "../DigitImage";
import { SEVEN } from "../digits";
import {
  BEFORE,
  CLASSES,
  EXPECTED,
  LAYERS,
  MISTAKE,
  OUTPUT,
  percent,
} from "../model";
import { Note } from "../Note";

/** "Finalmente" */
const SIGNAL = 0.35;
const STEP = 0.4;
/** "la capa de salida" */
const OUTPUTS = 1.55;
/** "una predicción" */
const PREDICTED = 3.1;
/** "Pero ¿qué ocurre" */
const COMPARE = 5;
/** "se equivoca" */
const ERROR = 6.25;

const POINTS = networkPoints({
  layers: LAYERS,
  left: 400,
  right: 960,
  centerY: 592,
  gap: 66,
});
const BAR = { x: 170, width: 640, height: 60 };

export const Prediction: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const grown = progress(time, OUTPUTS + 0.2, OUTPUTS + 1.4);
  const wrong = time >= ERROR;
  const compare = progress(time, COMPARE, COMPARE + 0.3);
  const error = progress(time, ERROR, ERROR + 0.25);
  const winner = wrong ? COLORS.warning : COLORS.brand;
  const packets = POINTS.slice(0, -1).flatMap((_, layer) =>
    layerPackets(POINTS, {
      layer,
      start: (SIGNAL + layer * STEP) * fps,
      duration: STEP * fps,
      color: COLORS.brand,
      minWeight: 0.6,
    }),
  );
  const cards = [
    { label: "Predicción", value: CLASSES[MISTAKE], x: 75 },
    { label: "Esperado", value: CLASSES[EXPECTED], x: 625 },
  ];
  return (
    <AbsoluteFill>
      <Canvas>
        <DigitImage
          x={75}
          y={467}
          size={250}
          digit={SEVEN}
          color={COLORS.muted}
        />
        <NeuralNetwork
          points={POINTS}
          radius={27}
          node={({ layer, index }) => {
            const output = layer === OUTPUT;
            return {
              label: output ? CLASSES[index] : undefined,
              color: output && index === MISTAKE ? winner : COLORS.brand,
              activation: output
                ? BEFORE[index] *
                  progress(time, OUTPUTS, OUTPUTS + 0.3) *
                  (index === MISTAKE ? 1.5 : 1)
                : 0.7 *
                  progress(
                    time,
                    SIGNAL + layer * STEP - 0.1,
                    SIGNAL + layer * STEP + 0.1,
                  ) *
                  sampleWeight({ layer, from: index, to: 7 }),
            };
          }}
          edge={(ref) => ({ weight: sampleWeight(ref) * 0.85 })}
        >
          <TrafficFlow packets={packets} />
        </NeuralNetwork>
        <g opacity={progress(time, OUTPUTS, OUTPUTS + 0.3)}>
          {CLASSES.map((name, i) => {
            const top = i === MISTAKE && time >= PREDICTED;
            return (
              <g key={name} transform={`translate(0 ${778 + i * 78})`}>
                <text
                  x={120}
                  y={47}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={800}
                  fontSize={52}
                  fill={COLORS.text}
                >
                  {name}
                </text>
                <rect
                  {...BAR}
                  rx={12}
                  fill={COLORS.surface}
                  stroke={COLORS.line}
                  strokeWidth={3}
                />
                <rect
                  x={BAR.x}
                  width={BAR.width * BEFORE[i] * grown}
                  height={BAR.height}
                  rx={12}
                  fill={top ? winner : COLORS.muted}
                />
                <text
                  x={1005}
                  y={46}
                  textAnchor="end"
                  fontFamily={FONTS.mono}
                  fontWeight={700}
                  fontSize={46}
                  fill={COLORS.text}
                >
                  {percent(BEFORE[i] * grown)}
                </text>
              </g>
            );
          })}
        </g>
        {cards.map(({ label, value, x }, i) => {
          const predicted = i === 0;
          return (
            <g
              key={label}
              transform={`translate(${x} 1040)`}
              opacity={
                predicted ? progress(time, PREDICTED, PREDICTED + 0.3) : compare
              }
            >
              <rect
                width={380}
                height={136}
                rx={20}
                fill={COLORS.surface}
                stroke={predicted ? winner : COLORS.text}
                strokeWidth={5}
              />
              <text
                x={28}
                y={82}
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={42}
                fill={COLORS.text}
              >
                {label}
              </text>
              <text
                x={318}
                y={104}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={100}
                fill={predicted ? winner : COLORS.text}
              >
                {value}
              </text>
            </g>
          );
        })}
        <text
          x={540}
          y={1130}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={800}
          fontSize={76}
          fill={COLORS.text}
          opacity={compare - error}
        >
          ≠
        </text>
        <AlertBadge x={540} y={1108} progress={error * 1.2} />
        <Note y={1234} opacity={error}>
          La diferencia entre ambos es el error
        </Note>
        <Note
          y={1234}
          quiet
          fontSize={36}
          opacity={progress(time, PREDICTED - 0.6, PREDICTED - 0.3) - error}
        >
          Valores ilustrativos · 3 de las 10 clases posibles
        </Note>
      </Canvas>
      <SceneTitle>Predicción</SceneTitle>
    </AbsoluteFill>
  );
};
