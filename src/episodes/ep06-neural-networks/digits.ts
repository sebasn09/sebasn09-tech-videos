import type { Point } from "../../components/geometry";

/** Handwritten digit: strokes made of points, in a box of 1x1. */
export type Digit = readonly (readonly Point[])[];

const STEPS = 10;

/** Smooth stroke that goes through every point (Catmull-Rom). */
const stroke = (...anchors: readonly (readonly [number, number])[]): Point[] =>
  anchors.slice(0, -1).flatMap((from, i) => {
    const before = anchors[i - 1] ?? from;
    const to = anchors[i + 1];
    const after = anchors[i + 2] ?? to;
    const last = i === anchors.length - 2;
    return Array.from({ length: STEPS + (last ? 1 : 0) }, (_, step) => {
      const t = step / STEPS;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * from[k] +
          (to[k] - before[k]) * t +
          (2 * before[k] - 5 * from[k] + 4 * to[k] - after[k]) * t * t +
          (3 * from[k] - before[k] - 3 * to[k] + after[k]) * t * t * t);
      return { x: at(0), y: at(1) };
    });
  });

/** The example of the whole episode. */
export const SEVEN: Digit = [
  stroke([0.2, 0.25], [0.4, 0.2], [0.6, 0.22], [0.8, 0.17]),
  stroke([0.8, 0.17], [0.66, 0.42], [0.54, 0.64], [0.47, 0.86]),
];

/** Another handwriting, to test the network with a new image. */
export const NEW_SEVEN: Digit = [
  stroke([0.22, 0.2], [0.45, 0.23], [0.76, 0.2]),
  stroke([0.76, 0.2], [0.6, 0.44], [0.48, 0.64], [0.34, 0.84]),
  stroke([0.36, 0.53], [0.52, 0.51], [0.7, 0.52]),
];

export const ONE: Digit = [
  stroke([0.34, 0.34], [0.44, 0.27], [0.54, 0.15]),
  stroke([0.54, 0.15], [0.53, 0.5], [0.5, 0.86]),
];

export const NINE: Digit = [
  stroke(
    [0.68, 0.32],
    [0.55, 0.16],
    [0.36, 0.23],
    [0.33, 0.42],
    [0.5, 0.5],
    [0.68, 0.32],
  ),
  stroke([0.68, 0.32], [0.67, 0.6], [0.56, 0.86]),
];

/** Pixels on each side of the image. */
export const PIXELS = 10;

const distance = (p: Point, a: Point, b: Point) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.min(
    1,
    Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};

/** Brightness (0-1) of each pixel, by row, with one decimal. */
export const toPixels = (digit: Digit): number[][] =>
  Array.from({ length: PIXELS }, (_, row) =>
    Array.from({ length: PIXELS }, (__, column) => {
      const center = { x: (column + 0.5) / PIXELS, y: (row + 0.5) / PIXELS };
      const nearest = Math.min(
        ...digit.flatMap((points) =>
          points.slice(1).map((b, i) => distance(center, points[i], b)),
        ),
      );
      const value = 1 - (nearest - 0.03) / 0.06;
      return Math.round(Math.min(1, Math.max(0, value)) * 10) / 10;
    }),
  );
