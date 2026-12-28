import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { FlagToggle } from "../../../components/FlagToggle";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Person } from "../../../components/Users";

const CARD = { x: 75, y: 456, width: 930, height: 232, step: 258 };
const ICON_X = 160;

const Variants: React.FC = () => (
  <g fontFamily={FONTS.sans} fontWeight={800} fontSize={60} textAnchor="middle">
    {["A", "B"].map((name, i) => (
      <g key={name} transform={`translate(${ICON_X - 56 + i * 112} 116)`}>
        <rect
          x={-48}
          y={-62}
          width={96}
          height={124}
          rx={16}
          fill={i === 0 ? COLORS.line : COLORS.brand}
          stroke={i === 0 ? COLORS.stable : COLORS.brand}
          strokeWidth={4}
        />
        <text y={22} fill={COLORS.text}>
          {name}
        </text>
      </g>
    ))}
  </g>
);

const Exposure: React.FC = () => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Person
        key={i}
        x={ICON_X - 72 + (i % 3) * 72}
        y={76 + Math.floor(i / 3) * 86}
        scale={0.95}
        fill={i === 0 ? COLORS.brand : COLORS.stable}
      />
    ))}
  </g>
);

export const Benefits: React.FC = () => {
  const time = useSeconds();
  /** "facilitan la experimentación", then "reducen el riesgo" */
  const cards = [
    {
      at: 0.6,
      title: "Experimentación",
      text: "Comparar dos variantes",
      icon: <Variants />,
    },
    {
      at: 2.1,
      title: "Exposición gradual",
      text: "Empezar con pocos usuarios",
      icon: <Exposure />,
    },
    {
      at: 3.1,
      title: "Menor riesgo",
      text: "Desactivar si algo falla",
      icon: (
        <FlagToggle
          x={ICON_X}
          y={116}
          on={1 - progress(time, 3.9, 4.15)}
          scale={1.15}
        />
      ),
    },
  ];
  return (
    <AbsoluteFill>
      <Canvas>
        {cards.map(({ at, title, text, icon }, i) => {
          const shown = progress(time, at, at + 0.35);
          return (
            <g
              key={title}
              transform={`translate(${CARD.x + 60 * (1 - shown)} ${CARD.y + i * CARD.step})`}
              opacity={shown}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={28}
                fill={COLORS.surface}
                stroke={COLORS.stable}
                strokeWidth={4}
              />
              {icon}
              <text
                x={316}
                y={108}
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={62}
                letterSpacing={-1.5}
                fill={COLORS.text}
              >
                {title}
              </text>
              <text
                x={318}
                y={170}
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={40}
                fill={COLORS.stable}
              >
                {text}
              </text>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle>Beneficios</SceneTitle>
    </AbsoluteFill>
  );
};
