import { AbsoluteFill, Easing, interpolate } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";

const ICON = 250;

const RollingIcon: React.FC<{ time: number }> = ({ time }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${i * 66} 0)`}>
        <rect y={-55} width={52} height={110} rx={12} fill={COLORS.line} />
        <rect
          y={-55}
          width={52}
          height={110}
          rx={12}
          fill={COLORS.brand}
          opacity={interpolate(
            time,
            [0.4 + i * 0.35, 0.6 + i * 0.35],
            [0, 1],
            clamp,
          )}
        />
      </g>
    ))}
  </g>
);

const BlueGreenIcon: React.FC<{ time: number }> = ({ time }) => {
  const moved = interpolate(time, [0.9, 1.25], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <g>
      {[COLORS.blue, COLORS.green].map((color, i) => (
        <rect
          key={color}
          x={i * 132}
          y={-55}
          width={118}
          height={110}
          rx={16}
          fill={color}
          opacity={0.3 + 0.7 * (i === 0 ? 1 - moved : moved)}
        />
      ))}
      <circle cx={59 + moved * 132} r={20} fill={COLORS.text} />
    </g>
  );
};

const CanaryIcon: React.FC<{ time: number }> = ({ time }) => (
  <g>
    {new Array(15).fill(0).map((_, i) => (
      <circle
        key={i}
        cx={18 + (i % 5) * 53}
        cy={-42 + Math.floor(i / 5) * 42}
        r={15}
        fill={i === 7 && time > 0.5 ? COLORS.brand : COLORS.line}
      />
    ))}
  </g>
);

const TECHNIQUES = [
  { name: "Rolling Update", Icon: RollingIcon, at: 0.3 },
  { name: "Blue-Green", Icon: BlueGreenIcon, at: 0.9 },
  { name: "Canary Release", Icon: CanaryIcon, at: 1.5 },
];

/** Overview of the three deployment strategies. */
export const Techniques: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        {TECHNIQUES.map(({ name, Icon, at }, i) => {
          const shown = interpolate(time, [at, at + 0.45], [0, 1], {
            ...clamp,
            easing: Easing.out(Easing.cubic),
          });
          return (
            <g
              key={name}
              transform={`translate(${120 + (1 - shown) * 80} ${510 + i * 260})`}
              opacity={shown}
            >
              <Icon time={time - at} />
              <text
                x={ICON + 60}
                y={24}
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={68}
                letterSpacing={-2}
                fill={COLORS.text}
              >
                {name}
              </text>
            </g>
          );
        })}
      </Canvas>
    </AbsoluteFill>
  );
};
