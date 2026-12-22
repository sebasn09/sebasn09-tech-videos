import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { LEVELS, Pyramid, PYRAMID } from "../../../components/Pyramid";
import { PYRAMID_POSITION } from "../PyramidFocus";

/** Seconds from the start of the scene. */
const PILE = 0.4; // "El objetivo no es tener más pruebas"
const DISCARD = 2.45;
const SORT = 3; // "sino tener las pruebas adecuadas"
const LEAVES = 4.55; // the logo grows at the same time

const TESTS = new Array(36).fill(0).map((_, i) => {
  // One of every three tests is worth keeping, each in its own level.
  const keeps = i % 3 === 0;
  const level = ([0, 1, 0, 2] as const)[((i / 3) % 4) | 0];
  const { top, bottom } = LEVELS[level];
  const y = mix(top, bottom, level === 2 ? 0.45 : 0.18);
  const half = (y / PYRAMID.height) * (PYRAMID.width / 2) - 24;
  return {
    keeps,
    level,
    appears: PILE + i * 0.05,
    x: 130 + random(`cx${i}`) * 820,
    y: 420 + random(`cy${i}`) * 700,
    targetX: 540 + (random(`cz${i}`) * 2 - 1) * half,
    targetY: PYRAMID_POSITION.y + y,
    lands: SORT + 0.55 + level * 0.3 + random(`cl${i}`) * 0.15,
  };
});

export const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = useSeconds();
  const move = progress(time, LEAVES, LEAVES + 0.6, Easing.inOut(Easing.cubic));
  const scale = mix(1, 0.44, move);
  const [unit, integration, endToEnd] = [0, 1, 2].map((level) =>
    progress(time, SORT + 0.55 + level * 0.3, SORT + 0.9 + level * 0.3),
  );
  const dimmed =
    progress(time, PILE + 0.4, PILE + 1.2) *
    (1 - progress(time, DISCARD, SORT));

  return (
    <AbsoluteFill>
      <Canvas>
        <Pyramid
          x={540 - (PYRAMID.width * scale) / 2}
          y={mix(PYRAMID_POSITION.y, 985, move)}
          scale={scale}
          highlight={[unit, integration, endToEnd]}
          labels={1 - move}
          opacity={1 - 0.6 * dimmed}
        />
        {TESTS.map((test, i) => {
          const shown = progress(time, test.appears, test.appears + 0.2);
          if (shown === 0) {
            return null;
          }
          if (!test.keeps) {
            const gone = progress(
              time,
              DISCARD + (i % 5) * 0.05,
              DISCARD + 0.45 + (i % 5) * 0.05,
            );
            return gone < 1 ? (
              <circle
                key={i}
                cx={test.x}
                cy={test.y + gone * 60}
                r={16 * shown}
                fill={COLORS.muted}
                opacity={1 - gone}
              />
            ) : null;
          }
          const t = progress(
            time,
            SORT,
            test.lands,
            Easing.inOut(Easing.cubic),
          );
          return t < 1 ? (
            <circle
              key={i}
              cx={mix(test.x, test.targetX, t)}
              cy={mix(test.y, test.targetY, t)}
              r={16 * shown}
              fill={time > DISCARD ? COLORS.text : COLORS.muted}
            />
          ) : null;
        })}
      </Canvas>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 830,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: interpolate(frame, [5.1 * fps, 5.45 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
