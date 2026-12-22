import { Easing, interpolate } from "remotion";
import { clamp } from "./animation";

/** Eased 0-1 progress between two moments, in seconds. */
export const progress = (
  time: number,
  start: number,
  end: number,
  easing: (t: number) => number = Easing.bezier(0.33, 1, 0.68, 1),
) => interpolate(time, [start, end], [0, 1], { ...clamp, easing });

/** 0-1-0 pulse that starts at `at`. */
export const pulse = (time: number, at: number, duration = 0.6) =>
  interpolate(time, [at, at + duration * 0.3, at + duration], [0, 1, 0], clamp);

export const mix = (from: number, to: number, t: number) =>
  from + (to - from) * t;
