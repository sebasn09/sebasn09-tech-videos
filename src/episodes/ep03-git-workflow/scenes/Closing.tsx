import { AbsoluteFill, Interactive } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { Person } from "../../../components/Users";
import { ModelGraph } from "../ModelGraph";

/** Seconds from the start of the scene. */
const LEAVES = 4.7; // the logo grows right after
const FACTORS = [
  { label: ["Equipo"], at: 2.1, x: 110 },
  { label: ["Frecuencia", "de entrega"], at: 3.1, x: 410 },
  { label: ["Proyecto"], at: 4.5, x: 710 },
];
const CARD = { y: 930, width: 260, height: 270 };

const ICONS = [
  <g key="team" fill={COLORS.text}>
    <Person x={-44} scale={0.75} opacity={0.6} />
    <Person x={44} scale={0.75} opacity={0.6} />
    <Person x={0} scale={1} />
  </g>,
  <g
    key="frequency"
    fill="none"
    stroke={COLORS.text}
    strokeWidth={8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M 34 -20 A 40 40 0 1 0 40 6" />
    <path d="M 38 -44 V -18 H 12" />
  </g>,
  <g
    key="project"
    fill="none"
    stroke={COLORS.text}
    strokeWidth={8}
    strokeLinejoin="round"
  >
    <path d="M -46 34 V -34 H -14 L -2 -20 H 46 V 34 Z" />
  </g>,
];

/** Two models side by side, without a winner, and what the choice needs. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const leaving = progress(time, LEAVES, LEAVES + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - leaving}>
          {(
            [
              { model: "git-flow", name: "Git Flow", x: 110 },
              { model: "trunk", name: "Trunk-Based", x: 555 },
            ] as const
          ).map(({ model, name, x }) => (
            <g key={model}>
              <rect
                x={x}
                y={470}
                width={415}
                height={310}
                rx={24}
                fill={COLORS.surface}
                stroke={COLORS.stable}
                strokeWidth={4}
              />
              <text
                x={x + 207}
                y={545}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={46}
                fill={COLORS.text}
              >
                {name}
              </text>
              <ModelGraph
                model={model}
                x={x + 35}
                y={610}
                scale={0.43}
                drawn={progress(time, 0.2, 1.8, (t) => t)}
              />
            </g>
          ))}
        </g>
        {FACTORS.map(({ label, at, x }, i) => {
          const lit = progress(time, at, at + 0.35);
          return (
            <g
              key={label[0]}
              transform={`translate(${x} ${CARD.y})`}
              opacity={progress(time, 0.5, 0.9)}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={24}
                fill={COLORS.surface}
                stroke={lit > 0.5 ? COLORS.brand : COLORS.line}
                strokeWidth={5}
              />
              <g opacity={0.3 + 0.7 * lit}>
                <g transform={`translate(${CARD.width / 2} 90)`}>{ICONS[i]}</g>
                <text
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={700}
                  fontSize={40}
                  fill={COLORS.text}
                >
                  {label.map((text, line) => (
                    <tspan
                      key={text}
                      x={CARD.width / 2}
                      y={(label.length > 1 ? 190 : 214) + line * 46}
                    >
                      {text}
                    </tspan>
                  ))}
                </text>
              </g>
            </g>
          );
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
          opacity: progress(time, 5.25, 5.55),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
