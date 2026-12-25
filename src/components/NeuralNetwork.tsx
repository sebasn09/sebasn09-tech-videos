import { useId } from "react";
import { COLORS, FONTS } from "../brand/theme";
import { linkPath, type Point } from "./geometry";
import type { Packet } from "./TrafficFlow";

/** Position of every neuron, by layer. */
export type NetworkPoints = readonly (readonly Point[])[];

type NodeRef = { readonly layer: number; readonly index: number };
/** Connection from a neuron of `layer` to one of the next layer. */
type EdgeRef = {
  readonly layer: number;
  readonly from: number;
  readonly to: number;
};

type NodeState = {
  /** 0 is hidden, 1 is complete. */
  readonly shown?: number;
  /** 0-1, how much the neuron is lit. */
  readonly activation?: number;
  readonly color?: string;
  readonly label?: string;
};

type EdgeState = {
  /** 0-1, part of the connection already drawn. */
  readonly drawn?: number;
  /** Draws it from the next layer back to `layer`. */
  readonly fromEnd?: boolean;
  /** 0-1, shown as thickness and brightness. */
  readonly weight?: number;
  readonly color?: string;
};

/** Layers from left to right, each one centered on `centerY`. */
export const networkPoints = ({
  layers,
  left,
  right,
  centerY,
  gap,
}: {
  /** Neurons in each layer. */
  readonly layers: readonly number[];
  readonly left: number;
  readonly right: number;
  readonly centerY: number;
  readonly gap: number;
}): NetworkPoints =>
  layers.map((count, layer) =>
    Array.from({ length: count }, (_, i) => ({
      x: left + ((right - left) * layer) / (layers.length - 1),
      y: centerY + (i - (count - 1) / 2) * gap,
    })),
  );

/** Illustrative weight (0-1) of a connection. Every `seed` gives another set. */
export const sampleWeight = ({ layer, from, to }: EdgeRef, seed = 0) => {
  let hash =
    Math.imul(layer + 1, 73856093) ^
    Math.imul(from + 1, 19349663) ^
    Math.imul(to + 1, 83492791) ^
    Math.imul(seed + 1, 1640531527);
  hash = Math.imul(hash ^ (hash >>> 15), 739982445);
  hash = Math.imul(hash ^ (hash >>> 12), 695872825);
  return ((hash ^ (hash >>> 15)) >>> 0) / 2 ** 32;
};

/** Signals that cross the connections after `layer`, for a TrafficFlow. */
export const layerPackets = (
  points: NetworkPoints,
  {
    layer,
    start,
    duration,
    color,
    backwards = false,
    minWeight = 0.6,
    seed = 0,
  }: {
    readonly layer: number;
    /** In frames, as in Packet. */
    readonly start: number;
    readonly duration: number;
    readonly color: string;
    /** From the output to the input. */
    readonly backwards?: boolean;
    /** Weaker connections carry no visible signal, to keep the image clear. */
    readonly minWeight?: number;
    /** The same one used to draw the weights. */
    readonly seed?: number;
  },
): Packet[] =>
  points[layer].flatMap((a, from) =>
    points[layer + 1].flatMap((b, to) =>
      sampleWeight({ layer, from, to }, seed) < minWeight
        ? []
        : [
            {
              id: `${layer}-${from}-${to}-${start}`,
              from: backwards ? b : a,
              to: backwards ? a : b,
              start,
              duration,
              color,
              axis: "horizontal" as const,
            },
          ],
    ),
  );

/** Fully connected network. Render inside an <svg>. */
export const NeuralNetwork: React.FC<{
  readonly points: NetworkPoints;
  readonly radius?: number;
  readonly node?: (ref: NodeRef) => NodeState;
  readonly edge?: (ref: EdgeRef) => EdgeState;
  /** Drawn over the connections and under the neurons. */
  readonly children?: React.ReactNode;
}> = ({
  points,
  radius = 34,
  node = (): NodeState => ({}),
  edge = (): EdgeState => ({}),
  children,
}) => {
  const glowId = useId();
  return (
    <g>
      {points.slice(0, -1).flatMap((layerPoints, layer) =>
        layerPoints.flatMap((a, from) =>
          points[layer + 1].map((b, to) => {
            const {
              drawn = 1,
              fromEnd = false,
              weight = 0.25,
              color = COLORS.stable,
            } = edge({ layer, from, to });
            return drawn > 0 ? (
              <path
                key={`${layer}-${from}-${to}`}
                d={linkPath(a, b, "horizontal")}
                fill="none"
                stroke={color}
                strokeWidth={1.5 + 7 * weight * weight}
                opacity={0.14 + 0.7 * weight * weight}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={fromEnd ? drawn - 1 : 1 - drawn}
              />
            ) : null;
          }),
        ),
      )}
      {children}
      {points.flatMap((layerPoints, layer) =>
        layerPoints.map(({ x, y }, index) => {
          const {
            shown = 1,
            activation = 0,
            color = COLORS.brand,
            label,
          } = node({ layer, index });
          const id = `${glowId}-${layer}-${index}`;
          return shown > 0 ? (
            <g
              key={id}
              transform={`translate(${x} ${y}) scale(${shown})`}
              opacity={Math.min(1, shown * 2)}
            >
              {activation > 0 ? (
                <>
                  <radialGradient id={id}>
                    <stop offset="0.35" stopColor={color} stopOpacity={0.55} />
                    <stop offset="1" stopColor={color} stopOpacity={0} />
                  </radialGradient>
                  <circle
                    r={radius * 2}
                    fill={`url(#${id})`}
                    opacity={activation}
                  />
                </>
              ) : null}
              <circle r={radius} fill={COLORS.surface} />
              <circle r={radius} fill={color} opacity={activation} />
              <circle
                r={radius}
                fill="none"
                stroke={activation > 0.5 ? COLORS.text : COLORS.stable}
                strokeWidth={4}
              />
              {label ? (
                <text
                  y={radius * 0.42}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={800}
                  fontSize={radius * 1.2}
                  fill={
                    color === COLORS.warning && activation > 0.5
                      ? COLORS.background
                      : COLORS.text
                  }
                >
                  {label}
                </text>
              ) : null}
            </g>
          ) : null;
        }),
      )}
    </g>
  );
};
