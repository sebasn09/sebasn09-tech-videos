import { AbsoluteFill, Interactive } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { dollars, OPTIMIZED, RESOURCE_IDS, totalOf } from "../costs";
import { ResourceIcon } from "../ResourceIcon";

/** The logo grows right after, before "también es una decisión económica". */
const LEAVES = 1.4;
const NAME = 2.4;

const ICONS = { y: 500, size: 200, step: 243, left: 75 };
const PILLS = [
  { name: "Arquitectura", at: 0.7 },
  { name: "Economía", at: 2.0 },
];
const PILL = { y: 980, width: 435, height: 116 };

/** The resources give way to the logo; what they mean stays below. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const linked = progress(time, PILLS[1].at + 0.2, PILLS[1].at + 0.5);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - progress(time, LEAVES, LEAVES + 0.25)}>
          {RESOURCE_IDS.map((id, i) => (
            <g
              key={id}
              transform={`translate(${ICONS.left + i * ICONS.step} ${ICONS.y})`}
              opacity={progress(time, 0.1 + i * 0.08, 0.35 + i * 0.08)}
            >
              <rect
                width={ICONS.size}
                height={ICONS.size}
                rx={30}
                fill={COLORS.surface}
                stroke={COLORS.stable}
                strokeWidth={4}
              />
              <ResourceIcon id={id} x={100} y={84} scale={1.35} />
              <text
                x={100}
                y={174}
                textAnchor="middle"
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={42}
                fill={COLORS.text}
              >
                {dollars(OPTIMIZED[id])}
              </text>
            </g>
          ))}
          <text
            x={540}
            y={810}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={60}
            fill={COLORS.text}
            opacity={progress(time, 0.45, 0.7)}
          >
            {`${dollars(totalOf(OPTIMIZED))} al mes (simulado)`}
          </text>
        </g>
        <path
          d={`M ${75 + PILL.width} ${PILL.y + PILL.height / 2} h ${60 * linked}`}
          stroke={COLORS.brand}
          strokeWidth={8}
          opacity={linked > 0 ? 1 : 0}
        />
        {PILLS.map(({ name, at }, i) => (
          <g
            key={name}
            transform={`translate(${75 + i * (PILL.width + 60)} ${PILL.y})`}
            opacity={progress(time, at, at + 0.3)}
          >
            <rect
              width={PILL.width}
              height={PILL.height}
              rx={28}
              fill={COLORS.surface}
              stroke={COLORS.brand}
              strokeWidth={5}
            />
            <text
              x={PILL.width / 2}
              y={77}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={800}
              fontSize={54}
              fill={COLORS.text}
            >
              {name}
            </text>
          </g>
        ))}
      </Canvas>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 815,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: progress(time, NAME, NAME + 0.3),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
