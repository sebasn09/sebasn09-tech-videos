import { COLORS } from "../../brand/theme";
import { Box, Text } from "./Text";

type At = { readonly x: number; readonly y: number };

/** Page with a folded corner, 84 x 108. (x, y) is its center. */
export const DocumentIcon: React.FC<
  At & { readonly scale?: number; readonly color?: string }
> = ({ x, y, scale = 1, color = COLORS.text }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill="none"
    stroke={color}
    strokeWidth={6}
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path d="M -42 -54 H 16 L 42 -28 V 54 H -42 Z M 16 -54 V -28 H 42" />
    <path d="M -22 -4 H 22 M -22 16 H 22 M -22 36 H 6" />
  </g>
);

const LAYERS = [
  [-28, 0, 28],
  [-42, -14, 14, 42],
  [-28, 0, 28],
];

/** Language model, as a small network 120 px wide. (x, y) is its center. */
export const ModelIcon: React.FC<
  At & { readonly scale?: number; readonly color?: string }
> = ({ x, y, scale = 1, color = COLORS.text }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {LAYERS.slice(0, -1).flatMap((layer, i) =>
      layer.flatMap((from) =>
        LAYERS[i + 1].map((to) => (
          <path
            key={`${i}${from}${to}`}
            d={`M ${-50 + i * 50} ${from} L ${i * 50} ${to}`}
            stroke={color}
            strokeWidth={2}
            opacity={0.5}
          />
        )),
      ),
    )}
    {LAYERS.flatMap((layer, i) =>
      layer.map((cy) => (
        <circle
          key={`${i}${cy}`}
          cx={-50 + i * 50}
          cy={cy}
          r={9}
          fill={color}
        />
      )),
    )}
  </g>
);

/** Message of a chat. The user speaks from the right, in red. */
export const Bubble: React.FC<{
  readonly y: number;
  readonly from: "user" | "assistant";
  readonly lines: readonly string[];
  readonly width: number;
  readonly size?: number;
  /** Border, when it is not the usual one. */
  readonly color?: string;
  readonly opacity?: number;
}> = ({ y, from, lines, width, size = 44, color, opacity = 1 }) => {
  const user = from === "user";
  const step = size * 1.3;
  return (
    <g
      transform={`translate(${user ? 1005 - width : 75} ${y})`}
      opacity={opacity}
    >
      <Box
        width={width}
        height={step * lines.length + 44}
        color={color ?? (user ? COLORS.brand : COLORS.stable)}
        fill={user ? COLORS.brand : COLORS.surface}
      />
      {lines.map((line, i) => (
        <Text key={line} x={32} y={22 + step * (i + 0.76)} size={size}>
          {line}
        </Text>
      ))}
    </g>
  );
};

/** Names the phase of a scene, so indexing and querying are not confused. */
export const PhaseLabel: React.FC<{
  readonly phase: 1 | 2;
  readonly opacity: number;
}> = ({ phase, opacity }) => (
  <g opacity={opacity}>
    {[
      { x: 75, name: "Fase 1:", detail: "indexar" },
      { x: 550, name: "Fase 2:", detail: "consultar" },
    ].map(({ x, name, detail }, i) => {
      const on = phase === i + 1;
      return (
        <g key={name} transform={`translate(${x} 426)`} opacity={on ? 1 : 0.45}>
          <rect
            width={455}
            height={64}
            rx={32}
            fill={on ? COLORS.brand : COLORS.surface}
            stroke={on ? COLORS.brand : COLORS.muted}
            strokeWidth={3}
          />
          <text
            x={227}
            y={44}
            textAnchor="middle"
            fontFamily="Inter"
            fontSize={36}
            fill={COLORS.text}
          >
            <tspan fontWeight={800}>{name}</tspan>
            <tspan fontWeight={500}>{` ${detail}`}</tspan>
          </text>
        </g>
      );
    })}
  </g>
);

/** Arrow that points down, drawn from 0 to 1. */
export const DownArrow: React.FC<
  At & { readonly length: number; readonly progress: number }
> = ({ x, y, length, progress }) =>
  progress > 0 ? (
    <path
      d={`M ${x} ${y} V ${y + length * progress} m -14 -14 l 14 14 l 14 -14`}
      fill="none"
      stroke={COLORS.brand}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : null;
