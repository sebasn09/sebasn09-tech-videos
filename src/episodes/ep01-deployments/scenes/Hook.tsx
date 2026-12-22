import { AbsoluteFill, Easing, interpolate } from "remotion";
import { COLORS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { APP_WINDOW_WIDTH, AppWindow } from "../../../components/AppWindow";
import { Canvas } from "../../../components/Canvas";
import { ServiceLine } from "../../../components/ServiceLine";

const UPDATE_START = 0.7;
/** "...sin interrumpir el servicio?" */
const DOWN = 3.3;

/** The problem: a naive update takes the service down. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  const shake =
    time > DOWN
      ? Math.sin((time - DOWN) * 60) *
        interpolate(time, [DOWN, DOWN + 0.4], [16, 0], clamp)
      : 0;
  return (
    <AbsoluteFill>
      <Canvas>
        <AppWindow
          x={(1080 - APP_WINDOW_WIDTH) / 2 + shake}
          y={420}
          version="v1"
          color={COLORS.stable}
          updating={
            time < UPDATE_START
              ? undefined
              : interpolate(time, [UPDATE_START, DOWN], [0, 0.72], {
                  ...clamp,
                  easing: Easing.inOut(Easing.quad),
                })
          }
          down={interpolate(time, [DOWN, DOWN + 0.2], [0, 1], clamp)}
        />
        <ServiceLine y={1080} downAt={DOWN} />
      </Canvas>
    </AbsoluteFill>
  );
};
