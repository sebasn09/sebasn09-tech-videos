import { AbsoluteFill, Interactive, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { linkPath, pointOnLink } from "../../../components/geometry";
import { progress } from "../../../components/motion";
import { COLLECTION } from "../api";
import { ClientIcon, type ClientKind } from "../Clients";

/** The API gives way to the logo; the clients stay below. */
const LEAVES = 2.75;
const NAME = 3.75;

const API = { x: 290, y: 500, width: 500, height: 200 } as const;
const CARD = { y: 940, width: 290, height: 270, step: 320 } as const;
const CLIENTS: readonly {
  kind: ClientKind;
  name: string;
  technology: string;
}[] = [
  { kind: "web", name: "Web", technology: "JavaScript" },
  { kind: "mobile", name: "Móvil", technology: "Kotlin" },
  { kind: "service", name: "Servicio", technology: "Python" },
];

/** Clients built with different technologies use the same API. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - progress(time, LEAVES, LEAVES + 0.25)}>
          {CLIENTS.map(({ kind }, i) => {
            const from = { x: 220 + i * CARD.step, y: CARD.y };
            const to = { x: 440 + i * 100, y: API.y + API.height };
            const t = ((frame + i * 9) % 30) / 30;
            const back = i % 2 === 1;
            const dot = pointOnLink(from, to, back ? 1 - t : t);
            return (
              <g key={kind} opacity={progress(time, 0.5, 0.8)}>
                <path
                  d={linkPath(from, to)}
                  fill="none"
                  stroke={COLORS.muted}
                  strokeWidth={5}
                />
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={13}
                  fill={back ? COLORS.text : COLORS.brand}
                />
              </g>
            );
          })}
          <g opacity={progress(time, 0.1, 0.4)}>
            <rect
              {...API}
              rx={32}
              fill={COLORS.surface}
              stroke={COLORS.brand}
              strokeWidth={6}
            />
            <text
              x={540}
              y={594}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={800}
              fontSize={68}
              fill={COLORS.text}
            >
              La misma API
            </text>
            <text
              x={540}
              y={658}
              textAnchor="middle"
              fontFamily={FONTS.mono}
              fontWeight={700}
              fontSize={46}
              fill={COLORS.stable}
            >
              {COLLECTION}
            </text>
          </g>
        </g>
        {CLIENTS.map(({ kind, name, technology }, i) => {
          const p = progress(time, 0.25 + i * 0.15, 0.55 + i * 0.15);
          return (
            <g
              key={kind}
              transform={`translate(${75 + i * CARD.step} ${CARD.y})`}
              opacity={p}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={28}
                fill={COLORS.surface}
                stroke={COLORS.stable}
                strokeWidth={5}
              />
              <ClientIcon kind={kind} x={CARD.width / 2} y={80} />
              <text
                x={CARD.width / 2}
                y={186}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={48}
                fill={COLORS.text}
              >
                {name}
              </text>
              <text
                x={CARD.width / 2}
                y={238}
                textAnchor="middle"
                fontFamily={FONTS.mono}
                fontWeight={500}
                fontSize={38}
                fill={COLORS.stable}
                opacity={progress(time, 2 + i * 0.15, 2.3 + i * 0.15)}
              >
                {technology}
              </text>
            </g>
          );
        })}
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
