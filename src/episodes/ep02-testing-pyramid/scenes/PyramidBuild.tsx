import { AbsoluteFill, Easing, random } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress, pulse } from "../../../components/motion";
import { LEVELS, Pyramid, PYRAMID } from "../../../components/Pyramid";
import { PYRAMID_POSITION } from "../PyramidFocus";

/** Second in which each level settles: "pirámide", "testing", "nos ayuda". */
const SETTLES = [0.8, 1.4, 2] as const;
const AXIS = 2.6; // "distribuir las pruebas"
const GUIDE = 3.5; // "de manera eficiente"

/** Loose tests that gather into levels. More at the base, as a tendency. */
const TESTS = [
  ...new Array(14).fill(0),
  ...new Array(8).fill(1),
  ...new Array(4).fill(2),
].map((level: 0 | 1 | 2, i) => {
  const { top, bottom } = LEVELS[level];
  const y = mix(top, bottom, level === 2 ? 0.75 : 0.5);
  const half = (y / PYRAMID.height) * (PYRAMID.width / 2) - 30;
  return {
    level,
    from: {
      x: 90 + random(`x${i}`) * 900,
      y: 420 + random(`y${i}`) * 760,
    },
    to: {
      x: 540 + (random(`t${i}`) * 2 - 1) * half,
      y: PYRAMID_POSITION.y + y,
    },
    delay: random(`d${i}`) * 0.25,
  };
});

export const PyramidBuild: React.FC = () => {
  const time = useSeconds();
  const [base, middle, top] = SETTLES.map((at) =>
    progress(time, at - 0.2, at + 0.25),
  );
  const [glowBase, glowMiddle, glowTop] = SETTLES.map((at) =>
    pulse(time, at, 1),
  );
  // The notes leave before the scene ends; the pyramid stays for the next one.
  const leaving = 1 - progress(time, 4.8, 5.05);
  const axis = progress(time, AXIS, AXIS + 0.7, Easing.inOut(Easing.cubic));
  const guide = progress(time, GUIDE, GUIDE + 0.4);
  const bottom = PYRAMID_POSITION.y + PYRAMID.height;

  return (
    <AbsoluteFill>
      <Canvas>
        <Pyramid
          {...PYRAMID_POSITION}
          built={[base, middle, top]}
          highlight={[glowBase, glowMiddle, glowTop]}
        />
        {TESTS.map(({ level, from, to, delay }, i) => {
          const at = SETTLES[level];
          const t = progress(
            time,
            at - 0.65 + delay,
            at + delay * 0.4,
            Easing.in(Easing.quad),
          );
          const shown = progress(time, 0, 0.25);
          return t < 1 ? (
            <circle
              key={i}
              cx={mix(from.x, to.x, t)}
              cy={mix(from.y, to.y, t)}
              r={14}
              fill={COLORS.stable}
              opacity={shown}
            />
          ) : null;
        })}
        <g opacity={leaving}>
          <g
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={38}
            fill={COLORS.text}
            textAnchor="end"
          >
            <g opacity={progress(time, AXIS + 0.5, AXIS + 0.8)}>
              <text x={930} y={468}>
                Más realistas
              </text>
              <text x={930} y={516}>
                y lentas
              </text>
            </g>
            <text
              x={930}
              y={bottom + 60}
              opacity={progress(time, AXIS, AXIS + 0.3)}
            >
              Más rápidas y aisladas
            </text>
          </g>
          {axis > 0 ? (
            <g
              fill="none"
              stroke={COLORS.text}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d={`M 965 ${bottom + 54} V ${mix(bottom + 54, 440, axis)}`}
              />
              <path
                d="M 951 456 L 965 438 L 979 456"
                opacity={axis > 0.97 ? 1 : 0}
              />
            </g>
          ) : null}
          <text
            x={540}
            y={1190}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={44}
            fill={COLORS.brand}
            opacity={guide}
          >
            Una guía, no una regla
          </text>
        </g>
      </Canvas>
    </AbsoluteFill>
  );
};
