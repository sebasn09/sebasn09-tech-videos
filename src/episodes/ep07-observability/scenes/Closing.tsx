import { AbsoluteFill, Interactive, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { progress } from "../../../components/motion";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { ServiceChain } from "../ServiceChain";
import { SIGNAL_CARD, SignalCard, SIGNALS } from "../signals";

/** "entender lo que sucede dentro de un sistema" */
const INSIDE = 2.1;
/** The logo grows right after, on "a partir de las señales". */
const LEAVES = 4.3;
const NAME = 5.3;

const SYSTEM = { x: 60, y: 470, width: 960, height: 310 };
const CARDS_Y = 960;

/** The system gives way to the logo; the signals that explain it stay. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const system = 1 - progress(time, LEAVES, LEAVES + 0.3);
  const links = SIGNALS.map((_, i) => {
    const x = SIGNAL_CARD.left + i * SIGNAL_CARD.step + SIGNAL_CARD.width / 2;
    return {
      from: { x, y: SYSTEM.y + SYSTEM.height },
      to: { x, y: CARDS_Y },
    };
  });
  const packets: Packet[] = links.flatMap((link, i) =>
    Array.from({ length: 6 }, (_, n) => ({
      ...link,
      id: `${i}-${n}`,
      start: (1 + n * 0.5 + i * 0.12) * fps,
      duration: 0.5 * fps,
      color: COLORS.brand,
    })),
  );
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={system * progress(time, 0.2, 0.5)}>
          {links.map((link, i) => (
            <Connection key={i} {...link} />
          ))}
          <TrafficFlow packets={packets} />
          <rect
            {...SYSTEM}
            rx={32}
            fill={COLORS.background}
            stroke={COLORS.stable}
            strokeWidth={4}
            strokeDasharray="16 12"
          />
          <text
            x={540}
            y={SYSTEM.y + 76}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={50}
            fill={COLORS.text}
          >
            Tu sistema
          </text>
          <ServiceChain
            y={SYSTEM.y + 122}
            own
            active={(i) =>
              progress(time, INSIDE + i * 0.35, INSIDE + 0.3 + i * 0.35)
            }
          />
        </g>
        {SIGNALS.map(({ kind, name }, i) => (
          <SignalCard
            key={kind}
            kind={kind}
            name={name}
            x={SIGNAL_CARD.left + i * SIGNAL_CARD.step}
            y={CARDS_Y}
            progress={progress(time, 0.5 + i * 0.2, 0.8 + i * 0.2)}
          />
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
