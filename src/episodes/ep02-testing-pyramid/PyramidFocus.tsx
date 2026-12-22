import { Easing } from "remotion";
import { useSeconds } from "../../components/animation";
import { mix, progress } from "../../components/motion";
import { Pyramid, PYRAMID, type Triple } from "../../components/Pyramid";

/** Position of the full pyramid, shared by every scene that shows it. */
export const PYRAMID_POSITION = {
  x: (1080 - PYRAMID.width) / 2,
  y: 440,
} as const;

const CORNER = { x: 868, y: 200, scale: 0.145 };

/**
 * Presents a level on the full pyramid, which then shrinks into a corner and
 * stays there as a "you are here" indicator.
 */
export const PyramidFocus: React.FC<{
  readonly level: 0 | 1 | 2;
  /** Second in which the level lights up. */
  readonly lightsAt: number;
  /** Second in which the pyramid moves to the corner. */
  readonly leavesAt: number;
}> = ({ level, lightsAt, leavesAt }) => {
  const time = useSeconds();
  const light = progress(time, lightsAt, lightsAt + 0.35);
  const move = progress(
    time,
    leavesAt,
    leavesAt + 0.5,
    Easing.inOut(Easing.cubic),
  );
  const highlight = [0, 1, 2].map((i) => (i === level ? light : 0));
  return (
    <Pyramid
      x={mix(PYRAMID_POSITION.x, CORNER.x, move)}
      y={mix(PYRAMID_POSITION.y, CORNER.y, move)}
      scale={mix(1, CORNER.scale, move)}
      highlight={highlight as unknown as Triple}
      labels={1 - Math.min(1, move * 2.5)}
    />
  );
};
