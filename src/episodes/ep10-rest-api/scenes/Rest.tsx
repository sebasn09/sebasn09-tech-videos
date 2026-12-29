import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ClientIcon } from "../Clients";

const NODE = { y: 480, width: 250, height: 300 } as const;
const NODES = [
  { x: 75, name: "Cliente", detail: "Pide", at: 0.2 },
  { x: 415, name: "API", detail: "Conecta", at: 2.1 },
  { x: 755, name: "Servidor", detail: "Responde", at: 0.35 },
] as const;
const LINE_Y = { go: 590, back: 670 } as const;

/** "API REST" */
const AT = { traffic: 3.05, style: 1.2, http: 2.5 };

const FACTS = [
  {
    at: AT.style,
    title: "Estilo de arquitectura",
    detail: "Reglas de diseño, no un protocolo",
  },
  {
    at: AT.http,
    title: "Comúnmente sobre HTTP",
    detail: "HTTP sí es un protocolo",
  },
];

/** Client, API and server; what REST is and what it is not. */
export const Rest: React.FC = () => {
  const time = useSeconds();
  const api = progress(time, NODES[1].at, NODES[1].at + 0.35);
  return (
    <AbsoluteFill>
      <Canvas>
        {[
          [325, 415],
          [665, 755],
        ].map(([from, to], i) => (
          <g key={from}>
            <path
              d={`M ${from} ${LINE_Y.go} H ${to} M ${to} ${LINE_Y.back} H ${from}`}
              stroke={COLORS.muted}
              strokeWidth={5}
            />
            {[0, 1].map((n) => {
              const start = 0.7 + n * 1.5;
              const go = progress(time, start + i * 0.3, start + 0.3 + i * 0.3);
              const back = progress(
                time,
                start + 0.75 + (1 - i) * 0.3,
                start + 1.05 + (1 - i) * 0.3,
              );
              return (
                <g key={n}>
                  <circle
                    cx={mix(from, to, go)}
                    cy={LINE_Y.go}
                    r={12}
                    fill={COLORS.brand}
                    opacity={go > 0 && go < 1 ? 1 : 0}
                  />
                  <circle
                    cx={mix(to, from, back)}
                    cy={LINE_Y.back}
                    r={12}
                    fill={COLORS.text}
                    opacity={back > 0 && back < 1 ? 1 : 0}
                  />
                </g>
              );
            })}
          </g>
        ))}
        {NODES.map(({ x, name, detail, at }, i) => {
          const isApi = i === 1;
          return (
            <g
              key={name}
              transform={`translate(${x} ${NODE.y})`}
              opacity={isApi ? 0.35 + 0.65 * api : progress(time, at, at + 0.3)}
            >
              <rect
                width={NODE.width}
                height={NODE.height}
                rx={30}
                fill={COLORS.surface}
                stroke={isApi && api > 0.5 ? COLORS.brand : COLORS.stable}
                strokeWidth={isApi ? 5 + 5 * pulse(time, AT.traffic) : 5}
              />
              {isApi ? (
                <text
                  x={NODE.width / 2}
                  y={122}
                  textAnchor="middle"
                  fontFamily={FONTS.mono}
                  fontWeight={700}
                  fontSize={80}
                  fill={COLORS.text}
                >
                  {"{ }"}
                </text>
              ) : (
                <ClientIcon
                  kind={i === 0 ? "mobile" : "service"}
                  x={NODE.width / 2}
                  y={96}
                  scale={1.15}
                />
              )}
              <text
                x={NODE.width / 2}
                y={214}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={48}
                fill={COLORS.text}
              >
                {name}
              </text>
              <text
                x={NODE.width / 2}
                y={264}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={38}
                fill={COLORS.stable}
              >
                {detail}
              </text>
            </g>
          );
        })}
        {FACTS.map(({ at, title, detail }, i) => {
          const p = progress(time, at, at + 0.35);
          return (
            <g
              key={title}
              transform={`translate(75 ${850 + i * 196 + (1 - p) * 30})`}
              opacity={p}
            >
              <rect
                width={930}
                height={170}
                rx={28}
                fill={COLORS.surface}
                stroke={i === 0 ? COLORS.brand : COLORS.stable}
                strokeWidth={5}
              />
              <text
                x={465}
                y={78}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={56}
                fill={COLORS.text}
              >
                {title}
              </text>
              <text
                x={465}
                y={132}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={40}
                fill={COLORS.stable}
              >
                {detail}
              </text>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle>API REST</SceneTitle>
    </AbsoluteFill>
  );
};
