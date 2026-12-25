import { AbsoluteFill, Interactive, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import {
  layerPackets,
  networkPoints,
  NeuralNetwork,
  sampleWeight,
} from "../../../components/NeuralNetwork";
import { TrafficFlow } from "../../../components/TrafficFlow";
import { DigitImage } from "../DigitImage";
import { SEVEN } from "../digits";
import { AFTER, CLASSES, LAYERS, OUTPUT } from "../model";

/** Each word with its own moment in the narration. */
const WORDS = [
  { word: "MATEMÁTICAS", at: 1.7 },
  { word: "DATOS", at: 2.9 },
  { word: "APRENDIZAJE", at: 3.6 },
];
const SIGNAL = 0.3;
const STEP = 0.35;
/** The logo grows right after. */
const LEAVES = 3.4;
const NAME = 4.3;

const POINTS = networkPoints({
  layers: LAYERS,
  left: 420,
  right: 940,
  centerY: 640,
  gap: 78,
});

/** The network that recognizes the 7 gives way to the logo. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const packets = [0, 1, 2].flatMap((layer) =>
    layerPackets(POINTS, {
      layer,
      start: (SIGNAL + layer * STEP) * fps,
      duration: STEP * fps,
      color: COLORS.brand,
      minWeight: 0.6,
    }),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - progress(time, LEAVES, LEAVES + 0.3)}>
          <DigitImage
            x={90}
            y={525}
            size={230}
            digit={SEVEN}
            color={COLORS.muted}
          />
          <NeuralNetwork
            points={POINTS}
            radius={31}
            node={({ layer, index }) => {
              const at = SIGNAL + layer * STEP;
              const lit = progress(time, at - 0.05, at + 0.15);
              return layer === OUTPUT
                ? { label: CLASSES[index], activation: AFTER[index] * lit }
                : {
                    activation:
                      0.75 * lit * sampleWeight({ layer, from: index, to: 7 }),
                  };
            }}
            edge={(ref) => ({ weight: sampleWeight(ref) })}
          >
            <TrafficFlow packets={packets} />
          </NeuralNetwork>
        </g>
        {WORDS.map(({ word, at }, i) => {
          const shown = progress(time, at, at + 0.3);
          return (
            <text
              key={word}
              x={540}
              y={1020 + i * 105 + 30 * (1 - shown)}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={800}
              fontSize={96}
              letterSpacing={-2}
              fill={i === WORDS.length - 1 ? COLORS.brand : COLORS.text}
              opacity={shown}
            >
              {word}
            </text>
          );
        })}
      </Canvas>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 815,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: progress(time, NAME, NAME + 0.3),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
