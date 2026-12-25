import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress, pulse } from "../../../components/motion";
import {
  layerPackets,
  networkPoints,
  NeuralNetwork,
  sampleWeight,
} from "../../../components/NeuralNetwork";
import { ScanLine } from "../../../components/ScanLine";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow } from "../../../components/TrafficFlow";
import { LAYERS } from "../model";

/** "una red neuronal" */
const NETWORK = 0.5;
/** "clasificar imágenes" */
const IMAGES = 2.6;
/** "reconocer sonidos" */
const SOUNDS = 4.6;
/** "procesar lenguaje" */
const LANGUAGE = 6.1;

const CARD = { x: 75, y: 440, width: 930, height: 252, gap: 20 };
const POINTS = networkPoints({
  layers: LAYERS,
  left: 200,
  right: 880,
  centerY: 830,
  gap: 125,
});

const Card: React.FC<{
  readonly index: number;
  readonly title: string;
  readonly at: number;
  readonly time: number;
  readonly children: React.ReactNode;
}> = ({ index, title, at, time, children }) => {
  const shown = progress(time, at, at + 0.35);
  return (
    <g
      transform={`translate(${CARD.x} ${
        CARD.y + index * (CARD.height + CARD.gap) + 50 * (1 - shown)
      })`}
      opacity={shown}
    >
      <rect
        width={CARD.width}
        height={CARD.height}
        rx={24}
        fill={COLORS.surface}
        stroke={pulse(time, at, 1.6) > 0.05 ? COLORS.brand : COLORS.line}
        strokeWidth={5}
      />
      <text
        x={32}
        y={58}
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={44}
        fill={COLORS.text}
      >
        {title}
      </text>
      {children}
    </g>
  );
};

/** Answer of the network, in red. */
const Tag: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly progress: number;
  readonly children: string;
}> = ({ x, y, width, progress: shown, children }) => (
  <g transform={`translate(${x} ${y})`} opacity={shown}>
    <rect width={width} height={64} rx={32} fill={COLORS.brand} />
    <text
      x={width / 2}
      y={45}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={38}
      fill={COLORS.text}
    >
      {children}
    </text>
  </g>
);

const Arrow: React.FC<{ readonly x: number; readonly y: number }> = ({
  x,
  y,
}) => (
  <path
    d={`M ${x} ${y} h 56 m -18 -18 l 18 18 l -18 18`}
    fill="none"
    stroke={COLORS.text}
    strokeWidth={6}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const PICTURES = [
  {
    name: "Árbol",
    drawing: (
      <>
        <rect x={-9} y={16} width={18} height={40} fill={COLORS.muted} />
        <path d="M 0 -56 L 42 0 H 22 L 50 30 H -50 L -22 0 H -42 Z" />
      </>
    ),
  },
  {
    name: "Casa",
    drawing: (
      <>
        <path d="M 0 -54 L 62 0 H 44 V 54 H -44 V 0 H -62 Z" />
        <rect x={-14} y={12} width={28} height={42} fill={COLORS.surface} />
      </>
    ),
  },
  {
    name: "Auto",
    drawing: (
      <>
        <path d="M -72 28 V 0 L -44 -6 L -24 -38 H 26 L 48 -6 L 72 2 V 28 Z" />
        <circle
          cx={-38}
          cy={30}
          r={17}
          stroke={COLORS.surface}
          strokeWidth={7}
        />
        <circle
          cx={38}
          cy={30}
          r={17}
          stroke={COLORS.surface}
          strokeWidth={7}
        />
      </>
    ),
  },
];

const Images: React.FC<{ readonly time: number }> = ({ time }) => (
  <>
    {PICTURES.map(({ name, drawing }, i) => (
      <g key={name} transform={`translate(${32 + i * 298} 82)`}>
        <g transform="translate(62 72) scale(0.86)" fill={COLORS.stable}>
          {drawing}
        </g>
        <Tag
          x={134}
          y={42}
          width={136}
          progress={progress(
            time,
            IMAGES + 0.75 + i * 0.25,
            IMAGES + 0.95 + i * 0.25,
          )}
        >
          {name}
        </Tag>
      </g>
    ))}
    <ScanLine
      x={24}
      y={82}
      width={882}
      height={144}
      progress={progress(time, IMAGES + 0.45, IMAGES + 1.45, (t) => t)}
      direction="right"
    />
  </>
);

const BARS = 30;

const Sounds: React.FC<{ readonly time: number }> = ({ time }) => (
  <>
    {Array.from({ length: BARS }, (_, i) => {
      const envelope = Math.sin((Math.PI * (i + 0.5)) / BARS);
      const wave = Math.abs(
        Math.sin(i * 1.7 + time * 7) * Math.cos(i * 0.6 - time * 4),
      );
      const height = 14 + 120 * envelope * wave;
      return (
        <rect
          key={i}
          x={36 + i * 17}
          y={154 - height / 2}
          width={10}
          height={height}
          rx={5}
          fill={
            i / BARS < progress(time, SOUNDS + 0.2, SOUNDS + 0.9, (t) => t)
              ? COLORS.brand
              : COLORS.stable
          }
        />
      );
    })}
    <Arrow x={558} y={154} />
    <Tag
      x={634}
      y={122}
      width={264}
      progress={progress(time, SOUNDS + 0.75, SOUNDS + 0.95)}
    >
      Voz humana
    </Tag>
  </>
);

const Language: React.FC<{ readonly time: number }> = ({ time }) => (
  <>
    {["Hola,", "mundo"].map((word, i) => (
      <g key={word} transform={`translate(${32 + i * 184} 122)`}>
        <rect
          width={168}
          height={64}
          rx={14}
          fill={COLORS.background}
          stroke={COLORS.stable}
          strokeWidth={4}
        />
        <text
          x={84}
          y={45}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={40}
          fill={COLORS.text}
        >
          {word}
        </text>
      </g>
    ))}
    <Arrow x={416} y={154} />
    {["Hello,", "world"].map((word, i) => (
      <Tag
        key={word}
        x={506 + i * 200}
        y={122}
        width={186}
        progress={progress(
          time,
          LANGUAGE + 0.55 + i * 0.25,
          LANGUAGE + 0.75 + i * 0.25,
        )}
      >
        {word}
      </Tag>
    ))}
  </>
);

/** The same idea, with three kinds of data. */
export const Applications: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const leaves = progress(time, IMAGES - 0.35, IMAGES + 0.05);
  const packets = [0, 1, 2].flatMap((layer) =>
    layerPackets(POINTS, {
      layer,
      start: (NETWORK + 0.2 + layer * 0.45) * fps,
      duration: 0.45 * fps,
      color: COLORS.brand,
      minWeight: 0.6,
    }),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        {leaves < 1 ? (
          <g
            opacity={1 - leaves}
            transform={`translate(540 830) scale(${mix(1, 0.8, leaves)}) translate(-540 -830)`}
          >
            <NeuralNetwork
              points={POINTS}
              radius={42}
              node={({ layer }) => ({
                activation: pulse(time, NETWORK + 0.1 + layer * 0.45, 0.9),
              })}
              edge={(ref) => ({ weight: sampleWeight(ref) })}
            >
              <TrafficFlow packets={packets} />
            </NeuralNetwork>
          </g>
        ) : null}
        <Card index={0} title="Clasificar imágenes" at={IMAGES} time={time}>
          <Images time={time} />
        </Card>
        <Card index={1} title="Reconocer sonidos" at={SOUNDS} time={time}>
          <Sounds time={time} />
        </Card>
        <Card index={2} title="Procesar lenguaje" at={LANGUAGE} time={time}>
          <Language time={time} />
        </Card>
      </Canvas>
      <SceneTitle>Aplicaciones</SceneTitle>
    </AbsoluteFill>
  );
};
