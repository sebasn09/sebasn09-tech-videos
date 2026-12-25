import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge, CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { MetricChart } from "../../../components/MetricChart";
import { mix, progress, pulse } from "../../../components/motion";
import {
  layerPackets,
  networkPoints,
  NeuralNetwork,
  sampleWeight,
} from "../../../components/NeuralNetwork";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow } from "../../../components/TrafficFlow";
import { DigitImage } from "../DigitImage";
import { NEW_SEVEN, NINE, ONE, SEVEN } from "../digits";
import {
  AFTER,
  BEFORE,
  CLASSES,
  decimal,
  EXPECTED,
  FIRST_LOSS,
  LAYERS,
  MISTAKE,
  OUTPUT,
  UPDATE,
} from "../model";
import { Note } from "../Note";

/** One slow turn of the loop. "Durante el entrenamiento" */
const FORWARD = 0.6;
/** "calcula el error" */
const LOSS = 2.65;
/** "y ajusta" */
const GRADIENTS = 3.85;
/** "los pesos de las conexiones" */
const WEIGHTS = { start: 4.75, end: 6.6 };

/** "se repite muchas veces": fast turns, each one with another image. */
const REPEAT = 7.8;
const TURN = 0.7;
const TURNS = [
  { digit: ONE, predicted: 0, correct: true },
  { digit: NINE, predicted: 1, correct: false },
  { digit: SEVEN, predicted: 1, correct: true },
  { digit: NINE, predicted: 2, correct: true },
];
const REPEAT_END = REPEAT + TURN * TURNS.length;

/** "que la red aprenda a reconocer patrones": an image it has not seen. */
const TEST = 10.85;
const TEST_FORWARD = 11.4;
const RECOGNIZED = 12.4;

const STEP = 0.4;
const STEPS = ["Predicción", "Error", "Gradientes", "Pesos"];
const CHIP = { y: 438, width: 210, height: 84, gap: 30 };
const IMAGE = { x: 75, y: 652, size: 200 };
const POINTS = networkPoints({
  layers: LAYERS,
  left: 360,
  right: 890,
  centerY: 752,
  gap: 70,
});
const HOPS = [0, 1, 2];

/** Step of the loop at a given moment, or -1 outside of it. */
const currentStep = (time: number) => {
  if (time < FORWARD || time >= REPEAT_END) {
    return -1;
  }
  if (time >= REPEAT) {
    return Math.floor((((time - REPEAT) % TURN) / TURN) * STEPS.length);
  }
  return [LOSS, GRADIENTS, WEIGHTS.start].filter((at) => time >= at).length;
};

/**
 * Average error over many images. It goes down in general, but some
 * iterations make it worse.
 */
const loss = (time: number) => {
  const t = Math.max(0, time - REPEAT);
  const noise = 0.05 * Math.sin(t * 11) + 0.035 * Math.sin(t * 23);
  return 0.17 + 0.43 * Math.exp(-1.05 * t) + noise * Math.exp(-0.35 * t);
};

export const Training: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const step = currentStep(time);
  const turn =
    time >= REPEAT && time < REPEAT_END
      ? Math.min(TURNS.length - 1, Math.floor((time - REPEAT) / TURN))
      : -1;
  const testing = time >= TEST - 0.25;
  const recognized = progress(time, RECOGNIZED, RECOGNIZED + 0.4);

  const pass = (start: number, hop: number, seed = 0, backwards = false) =>
    HOPS.flatMap((layer) =>
      layerPackets(POINTS, {
        layer,
        start: (start + (backwards ? OUTPUT - 1 - layer : layer) * hop) * fps,
        duration: hop * fps,
        color: backwards ? COLORS.warning : COLORS.brand,
        backwards,
        seed,
      }),
    );
  const packets = [
    ...pass(FORWARD, STEP),
    ...pass(GRADIENTS, 0.3, 0, true),
    ...TURNS.flatMap((_, i) => [
      ...pass(REPEAT + i * TURN, 0.1, i + 1),
      ...pass(REPEAT + i * TURN + 0.36, 0.1, i + 1, true),
    ]),
    ...pass(TEST_FORWARD, 0.32, TURNS.length + 1),
  ];

  /** Finished updates of the weights: 1.5 is halfway through the second. */
  const updates =
    progress(time, WEIGHTS.start, WEIGHTS.end) +
    TURNS.reduce((sum, _, i) => {
      const at = REPEAT + (i + 0.7) * TURN;
      return sum + progress(time, at, at + 0.2);
    }, 0);
  const set = Math.floor(updates);
  const updating = pulse(time, WEIGHTS.start, 2);

  /** 0-1 for each class of the output layer. */
  const outputs = CLASSES.map((_, i) => {
    if (testing) {
      return AFTER[i] * progress(time, RECOGNIZED - 0.1, RECOGNIZED + 0.2);
    }
    if (turn >= 0) {
      return TURNS[turn].predicted === i ? 0.9 : 0.1;
    }
    return time < REPEAT
      ? Math.min(1, BEFORE[i] * 1.4) *
          progress(time, FORWARD + 1.1, FORWARD + 1.4)
      : 0;
  });
  const wrongOutput = testing
    ? -1
    : turn >= 0
      ? TURNS[turn].correct
        ? -1
        : TURNS[turn].predicted
      : time >= LOSS
        ? MISTAKE
        : -1;
  const digit = testing ? NEW_SEVEN : turn >= 0 ? TURNS[turn].digit : SEVEN;

  /** The connection of the example, which gets thinner. */
  const weight =
    UPDATE.weight -
    UPDATE.learningRate *
      UPDATE.gradient *
      progress(time, WEIGHTS.start + 0.5, WEIGHTS.end - 0.2);
  const results = [
    { name: "Error", value: FIRST_LOSS, at: LOSS, color: COLORS.warning },
    {
      name: "Gradiente",
      value: UPDATE.gradient,
      at: GRADIENTS,
      color: COLORS.stable,
    },
    { name: "Peso", value: weight, at: WEIGHTS.start, color: COLORS.text },
  ];

  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.25, 0.55)}>
          {STEPS.map((name, i) => {
            const x = 75 + i * (CHIP.width + CHIP.gap);
            const active = i === step;
            return (
              <g key={name} transform={`translate(${x} ${CHIP.y})`}>
                <rect
                  width={CHIP.width}
                  height={CHIP.height}
                  rx={18}
                  fill={active ? COLORS.brand : COLORS.surface}
                  stroke={active ? COLORS.text : COLORS.muted}
                  strokeWidth={4}
                />
                <text
                  x={CHIP.width / 2}
                  y={54}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={700}
                  fontSize={34}
                  fill={COLORS.text}
                >
                  {name}
                </text>
                {i > 0 ? (
                  <path
                    d="M -21 30 l 12 12 l -12 12"
                    fill="none"
                    stroke={COLORS.text}
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : null}
              </g>
            );
          })}
          <g
            fill="none"
            stroke={turn >= 0 ? COLORS.brand : COLORS.muted}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 900 536 V 548 Q 900 568 880 568 H 200 Q 180 568 180 548 V 538" />
            <path d="M 168 550 L 180 536 L 192 550" />
          </g>
        </g>
        <DigitImage
          {...IMAGE}
          digit={digit}
          drawn={testing ? progress(time, TEST - 0.2, TEST + 0.4) : 1}
          color={testing ? COLORS.text : COLORS.muted}
        />
        <text
          x={IMAGE.x + IMAGE.size / 2}
          y={IMAGE.y - 18}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={34}
          fill={COLORS.text}
          opacity={progress(time, TEST - 0.1, TEST + 0.2)}
        >
          Imagen nueva
        </text>
        <NeuralNetwork
          points={POINTS}
          radius={28}
          node={({ layer, index }) =>
            layer === OUTPUT
              ? {
                  label: CLASSES[index],
                  activation: outputs[index],
                  color: index === wrongOutput ? COLORS.warning : COLORS.brand,
                }
              : {
                  activation:
                    0.8 *
                    Math.max(
                      pulse(time, FORWARD + layer * STEP - 0.1, 0.8),
                      pulse(time, TEST_FORWARD + layer * 0.32 - 0.1, 1.2),
                      turn >= 0 ? 0.6 : 0,
                    ) *
                    sampleWeight({ layer, from: index, to: 7 + turn }),
                }
          }
          edge={(ref) => ({
            weight: mix(
              sampleWeight(ref, set),
              sampleWeight(ref, set + 1),
              updates - set,
            ),
            color: updating > 0.05 ? COLORS.text : COLORS.stable,
          })}
        >
          <TrafficFlow packets={packets} />
        </NeuralNetwork>
        <AlertBadge
          x={972}
          y={POINTS[OUTPUT][MISTAKE].y}
          progress={
            progress(time, LOSS, LOSS + 0.25) *
            (1 - progress(time, REPEAT - 0.3, REPEAT))
          }
        />
        <CheckBadge
          x={972}
          y={POINTS[OUTPUT][EXPECTED].y}
          progress={recognized}
        />
        <g opacity={1 - progress(time, REPEAT - 0.35, REPEAT - 0.1)}>
          {results.map(({ name, value, at, color }, i) => (
            <g
              key={name}
              transform={`translate(${75 + i * 320} 940)`}
              opacity={progress(time, at, at + 0.3)}
            >
              <rect
                width={290}
                height={220}
                rx={20}
                fill={COLORS.surface}
                stroke={color}
                strokeWidth={4}
              />
              <text
                x={145}
                y={58}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={38}
                fill={COLORS.text}
              >
                {name}
              </text>
              <text
                x={145}
                y={146}
                textAnchor="middle"
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={80}
                fill={color}
              >
                {decimal(value)}
              </text>
            </g>
          ))}
          <path
            d="M 775 1126 H 945"
            stroke={COLORS.text}
            strokeWidth={1.5 + 20 * weight * weight}
            strokeLinecap="round"
            opacity={
              (0.3 + 0.7 * weight) *
              progress(time, WEIGHTS.start, WEIGHTS.start + 0.3)
            }
          />
        </g>
        <g opacity={progress(time, REPEAT - 0.1, REPEAT + 0.15)}>
          <MetricChart
            x={75}
            y={934}
            width={930}
            height={240}
            label="Error promedio (ilustrativo)"
            value={loss}
            range={[REPEAT - 0.1, REPEAT_END + 0.4]}
            now={time}
            limitColor={COLORS.brand}
          />
          <text
            x={981}
            y={982}
            textAnchor="end"
            fontFamily={FONTS.sans}
            fontWeight={500}
            fontSize={34}
            fill={COLORS.stable}
          >
            iteraciones →
          </text>
        </g>
        <Note
          y={1236}
          opacity={
            progress(time, GRADIENTS, GRADIENTS + 0.3) -
            progress(time, REPEAT - 0.3, REPEAT)
          }
          fontSize={38}
        >
          El gradiente indica cómo ajustar cada peso
        </Note>
        <Note
          y={1236}
          opacity={
            progress(time, REPEAT, REPEAT + 0.3) -
            progress(time, TEST - 0.2, TEST)
          }
          fontSize={38}
        >
          Muchos ejemplos distintos, no una sola imagen
        </Note>
        <Note
          y={1236}
          opacity={progress(time, TEST + 0.2, TEST + 0.5)}
          quiet
          fontSize={38}
        >
          Entrenar ayuda, pero no garantiza acertar
        </Note>
      </Canvas>
      <SceneTitle>Entrenamiento</SceneTitle>
    </AbsoluteFill>
  );
};
