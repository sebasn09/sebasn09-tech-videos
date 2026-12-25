import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { progress } from "../../../components/motion";
import {
  networkPoints,
  NeuralNetwork,
} from "../../../components/NeuralNetwork";
import { ScanLine } from "../../../components/ScanLine";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { DigitImage } from "../DigitImage";
import { PIXELS, SEVEN, toPixels } from "../digits";
import { decimal } from "../model";
import { Note } from "../Note";

/** Seconds from the start of the scene. */
const WRITE = 0.3;
/** "información" */
const SCAN = { start: 1.45, end: 2.45 };
/** "como los píxeles" */
const VALUES = 2.65;

const IMAGE = { x: 75, y: 500, size: 480 };
const CELL = IMAGE.size / PIXELS;
/** One column of the image: it crosses the 7 twice. */
const COLUMN = 5;
const ROWS = [1, 3, 5, 7, 9];
const CHIP = { x: 632, width: 124, height: 76 };
const [NEURONS] = networkPoints({
  layers: [ROWS.length, 1],
  left: 915,
  right: 1300,
  centerY: 740,
  gap: 118,
});
const IMAGE_PIXELS = toPixels(SEVEN);

export const Input: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const scan = progress(time, SCAN.start, SCAN.end, (t) => t);
  const inputs = ROWS.map((row, i) => {
    const at = VALUES + i * 0.12;
    return {
      row,
      at,
      value: IMAGE_PIXELS[row][COLUMN],
      neuron: NEURONS[i],
      pixel: {
        x: IMAGE.x + (COLUMN + 1) * CELL,
        y: IMAGE.y + (row + 0.5) * CELL,
      },
    };
  });
  const packets: Packet[] = inputs.map(({ row, at, neuron }) => ({
    id: `${row}`,
    from: { x: CHIP.x + CHIP.width, y: neuron.y },
    to: neuron,
    start: (at + 0.4) * fps,
    duration: 0.4 * fps,
    color: COLORS.brand,
    axis: "horizontal",
  }));
  return (
    <AbsoluteFill>
      <Canvas>
        <DigitImage
          {...IMAGE}
          digit={SEVEN}
          drawn={progress(time, WRITE, WRITE + 0.9, (t) => t)}
          pixelated={scan}
          color={COLORS.muted}
        />
        <ScanLine
          x={IMAGE.x}
          y={IMAGE.y}
          width={IMAGE.size}
          height={IMAGE.size}
          progress={scan}
        />
        {inputs.map(({ row, at, value, neuron, pixel }) => {
          const shown = progress(time, at, at + 0.25);
          return (
            <g key={row} opacity={shown}>
              <Connection
                from={pixel}
                to={{ x: CHIP.x, y: neuron.y }}
                axis="horizontal"
                color={COLORS.brand}
              />
              <Connection
                from={{ x: CHIP.x + CHIP.width, y: neuron.y }}
                to={neuron}
                axis="horizontal"
              />
              <rect
                x={pixel.x - CELL}
                y={pixel.y - CELL / 2}
                width={CELL}
                height={CELL}
                fill="none"
                stroke={COLORS.brand}
                strokeWidth={6}
              />
              <rect
                x={CHIP.x}
                y={neuron.y - CHIP.height / 2}
                width={CHIP.width}
                height={CHIP.height}
                rx={16}
                fill={COLORS.surface}
                stroke={COLORS.brand}
                strokeWidth={4}
              />
              <text
                x={CHIP.x + CHIP.width / 2}
                y={neuron.y + 16}
                textAnchor="middle"
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={46}
                fill={COLORS.text}
              >
                {decimal(value)}
              </text>
            </g>
          );
        })}
        <TrafficFlow packets={packets} />
        <g opacity={progress(time, 0.4, 0.7)}>
          <NeuralNetwork
            points={[NEURONS]}
            radius={42}
            node={({ index }) => {
              const { at, value } = inputs[index];
              return {
                activation: value * progress(time, at + 0.75, at + 0.95),
              };
            }}
          />
          <text
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={40}
            fill={COLORS.text}
          >
            <tspan x={915} y={1090}>
              Capa de
            </tspan>
            <tspan x={915} y={1136}>
              entrada
            </tspan>
            <tspan
              x={915}
              y={1178}
              fontWeight={500}
              fontSize={34}
              fill={COLORS.stable}
            >
              5 de 100
            </tspan>
          </text>
        </g>
        <text
          x={IMAGE.x + IMAGE.size / 2}
          y={1048}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={40}
          fill={COLORS.text}
          opacity={progress(time, SCAN.end, SCAN.end + 0.25)}
        >
          Imagen de 10 × 10 píxeles
        </text>
        <Note opacity={progress(time, VALUES + 0.3, VALUES + 0.6)} y={1240}>
          Cada píxel es un número: 0 negro, 1 blanco
        </Note>
      </Canvas>
      <SceneTitle>Entrada</SceneTitle>
    </AbsoluteFill>
  );
};
