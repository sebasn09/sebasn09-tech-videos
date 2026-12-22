import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { APP_WINDOW_WIDTH, AppWindow } from "../../../components/AppWindow";
import { Canvas } from "../../../components/Canvas";
import { ServiceLine } from "../../../components/ServiceLine";

/** Update windows, in seconds from the start of the scene. */
const UPDATES = [
  { start: 0.5, end: 2.3, version: "v2" }, // "reducir riesgos"
  { start: 2.9, end: 4.2, version: "v3" }, // "mantener el servicio"
];
const APP_LEAVES = 5;

/** Same application as in the hook, now updated without interruptions. */
export const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = useSeconds();
  const current = UPDATES.filter(({ end }) => time >= end).at(-1);
  const running = UPDATES.find(({ start, end }) => time >= start && time < end);
  const leaving = interpolate(time, [APP_LEAVES, APP_LEAVES + 0.35], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - leaving} transform={`translate(0 ${-60 * leaving})`}>
          <AppWindow
            x={(1080 - APP_WINDOW_WIDTH) / 2}
            y={420}
            version={current?.version ?? "v1"}
            color={current ? COLORS.brand : COLORS.stable}
            updating={
              running
                ? interpolate(time, [running.start, running.end], [0, 1], clamp)
                : undefined
            }
          />
        </g>
        <ServiceLine y={1060} />
        <text
          x={540}
          y={1215}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={42}
          fill={COLORS.text}
        >
          Servicio disponible
        </text>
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
          opacity: interpolate(frame, [5.7 * fps, 6.1 * fps], [0, 1], {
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
