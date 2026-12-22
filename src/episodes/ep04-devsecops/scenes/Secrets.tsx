import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge, CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { CodeCard } from "../../../components/CodeCard";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ScanLine } from "../../../components/ScanLine";

const CODE = { x: 90, y: 510, width: 900, fontSize: 39 };
const LINE_HEIGHT = CODE.fontSize * 1.55;

/** Obviously fake values, each one found when the narration names it. */
const SECRETS = [
  {
    key: "clave",
    value: '"EJEMPLO-NO-REAL"',
    env: "CLAVE",
    at: 2.95,
    revoked: "revocada",
  },
  {
    key: "token",
    value: '"TOKEN-FICTICIO"',
    env: "TOKEN",
    at: 4.3,
    revoked: "revocado",
  },
  {
    key: "apiKey",
    value: '"KEY-DE-EJEMPLO"',
    env: "API_KEY",
    at: 5.45,
    revoked: "revocada",
  },
];
const FIRST_LINE = 2;

/** "que fueron incluidos": the exposed credentials stop being valid. */
const REVOKE = 6.25;
/** "accidentalmente en el código": then the code stops having them. */
const REMOVE = 7.3;

const STEPS = [
  {
    label: "Revocar o rotar",
    at: REVOKE,
    icon: "M 26 -14 A 30 30 0 1 0 30 6 M 28 -34 V -12 H 6",
  },
  {
    label: "Quitar del código",
    at: REMOVE,
    icon: "M -12 -22 L -32 0 L -12 22 M 12 -22 L 32 0 L 12 22",
  },
];

/** Finding a secret is the start: it is revoked and it leaves the code. */
export const Secrets: React.FC = () => {
  const time = useSeconds();
  const revoked = progress(time, REVOKE + 0.1, REVOKE + 0.6);
  const removed = time >= REMOVE + 0.25;
  const rewrite = progress(time, REMOVE + 0.25, REMOVE + 0.8, (t) => t);
  const lines = [
    ["const config = {"],
    ['  usuario: "demo",'],
    ...SECRETS.map(({ key, value, env, at }) => {
      if (removed) {
        const text = `process.env.${env},`;
        return [
          `  ${key}: `,
          {
            text: text.slice(0, Math.round(text.length * rewrite)),
            color: COLORS.text,
          },
        ];
      }
      return [
        `  ${key}: `,
        {
          text: value,
          color:
            revoked > 0.5
              ? COLORS.muted
              : time >= at
                ? COLORS.warning
                : COLORS.stable,
        },
        ",",
      ];
    }),
    ["};"],
  ];
  return (
    <AbsoluteFill>
      <Canvas>
        <text
          x={CODE.x + 6}
          y={CODE.y - 22}
          fontFamily={FONTS.mono}
          fontWeight={700}
          fontSize={38}
          fill={COLORS.text}
          opacity={progress(time, 0.3, 0.6)}
        >
          config.js
        </text>
        <g opacity={progress(time, 0.3, 0.6)}>
          <CodeCard
            {...CODE}
            typed={progress(time, 0.5, 1.9, (t) => t)}
            lines={lines}
          />
        </g>
        {SECRETS.map(({ key, value, at, revoked: label }, i) => {
          const y = CODE.y + 24 + (FIRST_LINE + i) * LINE_HEIGHT;
          const start = CODE.x + 32 + (key.length + 4) * CODE.fontSize * 0.6;
          const width = value.length * CODE.fontSize * 0.6;
          const found = progress(time, at, at + 0.2);
          return removed ? null : (
            <g key={key} opacity={found}>
              <rect
                x={start - 7}
                y={y + 4}
                width={width + 9}
                height={LINE_HEIGHT - 8}
                rx={12}
                fill={COLORS.warning}
                fillOpacity={
                  (0.12 + 0.25 * pulse(time, at, 0.7)) * (1 - revoked)
                }
                stroke={revoked > 0.5 ? COLORS.muted : COLORS.warning}
                strokeWidth={4}
              />
              {/* A revoked credential does not work anymore. */}
              <path
                d={`M ${start} ${y + LINE_HEIGHT / 2} h ${width * revoked}`}
                stroke={COLORS.text}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={revoked > 0 ? 1 : 0}
              />
              <g transform={`translate(890 ${y + LINE_HEIGHT / 2}) scale(0.7)`}>
                <AlertBadge x={0} y={0} progress={found * (1 - revoked)} />
              </g>
              <text
                x={920}
                y={y + LINE_HEIGHT / 2 + 11}
                textAnchor="end"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={32}
                fill={COLORS.text}
                opacity={progress(revoked, 0.6, 1)}
              >
                {label}
              </text>
            </g>
          );
        })}
        <ScanLine
          x={CODE.x}
          y={CODE.y}
          width={CODE.width}
          height={6 * LINE_HEIGHT + 48}
          progress={progress(time, 1.95, 2.95, (t) => t)}
        />
        <text
          x={540}
          y={1090}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={44}
          fill={COLORS.text}
          opacity={
            progress(time, SECRETS[0].at, SECRETS[0].at + 0.2) *
            (1 - progress(time, REVOKE - 0.45, REVOKE - 0.3))
          }
        >
          {`Credenciales en el código: ${SECRETS.filter(({ at }) => time >= at).length}`}
        </text>
        {STEPS.map(({ label, at, icon }, i) => {
          const lit = progress(time, at, at + 0.3);
          return (
            <g
              key={label}
              transform={`translate(${90 + i * 465} 1000)`}
              opacity={progress(time, REVOKE - 0.35, REVOKE - 0.05)}
            >
              <rect
                width={435}
                height={160}
                rx={24}
                fill={COLORS.surface}
                stroke={lit > 0.5 ? COLORS.brand : COLORS.line}
                strokeWidth={5}
              />
              <g opacity={0.4 + 0.6 * lit}>
                <path
                  transform="translate(217 58)"
                  d={icon}
                  fill="none"
                  stroke={COLORS.text}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x={217}
                  y={134}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={700}
                  fontSize={42}
                  fill={COLORS.text}
                >
                  {label}
                </text>
              </g>
              <CheckBadge
                x={420}
                y={10}
                progress={progress(time, at + 0.5, at + 0.9)}
              />
            </g>
          );
        })}
        <text
          x={540}
          y={1232}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={42}
          fill={COLORS.text}
          opacity={progress(time, REVOKE - 0.35, REVOKE - 0.05)}
        >
          Ocultar la credencial no basta
        </text>
      </Canvas>
      <SceneTitle fontSize={86}>Detección de secretos</SceneTitle>
    </AbsoluteFill>
  );
};
