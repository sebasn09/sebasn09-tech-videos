import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ControlTag } from "../ControlTag";

/** "imágenes Docker" */
const OPENS = { start: 1, end: 1.7 };
/** "detectar vulnerabilidades" */
const SCAN = { start: 2.8, end: 4.6 };
/** "en los contenedores" */
const NOTE = 4.65;

const CENTER_X = 320;
const HALF = { width: 230, height: 70 };
const THICKNESS = 40;
const TOP = 640;
const SPACING = 135;

/** From top to bottom, as they are stacked in the image. */
const LAYERS = [
  { name: "Aplicación", detail: "tu código" },
  { name: "Librerías", detail: "paquetes" },
  { name: "Runtime", detail: "entorno" },
  { name: "Sistema base", detail: "imagen base" },
];
const RISKY = 1;

const slab = (y: number) =>
  `M ${CENTER_X} ${y - HALF.height} l ${HALF.width} ${HALF.height} l ${-HALF.width} ${HALF.height} l ${-HALF.width} ${-HALF.height} Z`;

/** The image opens in layers, and the scanner goes through all of them. */
export const ContainerScan: React.FC = () => {
  const time = useSeconds();
  const open = progress(time, OPENS.start, OPENS.end);
  const scan = progress(time, SCAN.start, SCAN.end, (t) => t);
  const spacing = mix(THICKNESS + 4, SPACING, open);
  const offset = mix(150, 0, open);
  const layerY = (i: number) => TOP + offset + i * spacing;
  const scanFrom = TOP - 60;
  const scanTo = TOP + 3 * SPACING + 60;
  const reachedAt = (y: number) =>
    mix(SCAN.start, SCAN.end, (y - scanFrom) / (scanTo - scanFrom));
  const foundAt = reachedAt(TOP + RISKY * SPACING);
  const found = progress(time, foundAt, foundAt + 0.25);
  return (
    <AbsoluteFill>
      <Canvas>
        <ControlTag
          name="Docker"
          nameWidth={210}
          detail="imagen tienda:1.0"
          detailWidth={296}
          progress={progress(time, 0.95, 1.3)}
        />
        {LAYERS.map((_, k) => LAYERS.length - 1 - k).map((i) => {
          const { name, detail } = LAYERS[i];
          const y = layerY(i);
          const risky = i === RISKY && found > 0;
          const color = risky ? COLORS.warning : COLORS.stable;
          const checked = progress(
            time,
            reachedAt(TOP + i * SPACING),
            reachedAt(TOP + i * SPACING) + 0.2,
          );
          return (
            <g key={name} opacity={progress(time, 0.3, 0.6)}>
              <path
                d={`M ${CENTER_X - HALF.width} ${y} v ${THICKNESS} l ${HALF.width} ${HALF.height} l ${HALF.width} ${-HALF.height} v ${-THICKNESS}`}
                fill={COLORS.background}
                stroke={color}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <path
                d={slab(y)}
                fill={COLORS.surface}
                stroke={color}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              {risky ? (
                <path
                  d={slab(y)}
                  fill={COLORS.warning}
                  opacity={0.28 * found}
                />
              ) : null}
              <g opacity={progress(open, 0.6, 1)} fontFamily={FONTS.sans}>
                <path
                  d={`M ${CENTER_X + HALF.width + 12} ${y + 8} H 606`}
                  stroke={color}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <text
                  x={626}
                  y={y + 6}
                  fontWeight={700}
                  fontSize={44}
                  fill={risky ? COLORS.warning : COLORS.text}
                >
                  {name}
                </text>
                <text
                  x={626}
                  y={y + 50}
                  fontWeight={500}
                  fontSize={34}
                  fill={COLORS.stable}
                >
                  {risky
                    ? "vulnerabilidad conocida"
                    : checked > 0.5
                      ? "analizada"
                      : detail}
                </text>
              </g>
            </g>
          );
        })}
        <AlertBadge x={CENTER_X} y={layerY(RISKY)} progress={found * 1.2} />
        {scan > 0 && scan < 1 ? (
          <path
            d={slab(mix(scanFrom, scanTo, scan))}
            transform={`translate(${CENTER_X * -0.12} 0) scale(1.12 1)`}
            fill={COLORS.brand}
            fillOpacity={0.22}
            stroke={COLORS.brand}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        ) : null}
        <text
          x={540}
          y={1232}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={42}
          fill={COLORS.text}
          opacity={progress(time, NOTE, NOTE + 0.25)}
        >
          El contenedor hereda ese riesgo
        </text>
      </Canvas>
      <SceneTitle fontSize={92}>Container Scanning</SceneTitle>
    </AbsoluteFill>
  );
};
