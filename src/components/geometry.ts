export type Point = { readonly x: number; readonly y: number };

/** Direction in which a link leaves and enters its ends. */
export type Axis = "vertical" | "horizontal";

const controls = (from: Point, to: Point, axis: Axis): [Point, Point] => {
  if (axis === "horizontal") {
    const x = (from.x + to.x) / 2;
    return [
      { x, y: from.y },
      { x, y: to.y },
    ];
  }
  const y = (from.y + to.y) / 2;
  return [
    { x: from.x, y },
    { x: to.x, y },
  ];
};

/** S-curve between two points. */
export const linkPath = (from: Point, to: Point, axis: Axis = "vertical") => {
  const [a, b] = controls(from, to, axis);
  return `M ${from.x} ${from.y} C ${a.x} ${a.y} ${b.x} ${b.y} ${to.x} ${to.y}`;
};

/** Point at `t` (0-1) on the curve drawn by linkPath(). */
export const pointOnLink = (
  from: Point,
  to: Point,
  t: number,
  axis: Axis = "vertical",
): Point => {
  const [a, b] = controls(from, to, axis);
  const u = 1 - t;
  const at = (k: "x" | "y") =>
    u * u * u * from[k] +
    3 * u * u * t * a[k] +
    3 * u * t * t * b[k] +
    t * t * t * to[k];
  return { x: at("x"), y: at("y") };
};
