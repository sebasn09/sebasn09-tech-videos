import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ORDERS } from "../api";
import { ClientIcon } from "../Clients";

const APP = { y: 470, width: 330, height: 620 } as const;
const APPS = [
  { x: 75, name: "App móvil", kind: "mobile", color: COLORS.stable },
  { x: 675, name: "App web", kind: "web", color: COLORS.stable },
] as const;
const GAP = { left: 405, right: 675 } as const;
const CENTER = (GAP.left + GAP.right) / 2;
const REQUEST_Y = 660;
const RESPONSE_Y = 900;

/** "dos aplicaciones", "a través de Internet" */
const AT = { request: 0.25, response: 1.35, internet: 1.95 };

const Arrow: React.FC<{
  y: number;
  label: string;
  progress: number;
  back?: boolean;
}> = ({ y, label, progress: p, back = false }) => {
  const from = back ? GAP.right - 22 : GAP.left + 22;
  const to = back ? GAP.left + 22 : GAP.right - 22;
  const x = mix(from, to, p);
  const tip = back ? 22 : -22;
  const color = back ? COLORS.text : COLORS.brand;
  return p > 0 ? (
    <g>
      <path
        d={`M ${from} ${y} H ${x} m ${tip} -20 L ${x} ${y} l ${tip} 20`}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={CENTER}
        y={y - 44}
        textAnchor="middle"
        fontFamily={FONTS.sans}
        fontWeight={700}
        fontSize={42}
        fill={COLORS.text}
        opacity={Math.min(1, p * 2)}
      >
        {label}
      </text>
    </g>
  ) : null;
};

/** Two different applications: one asks and the other answers. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  const answered = progress(time, AT.response + 0.5, AT.response + 0.8);
  return (
    <AbsoluteFill>
      <Canvas>
        {APPS.map(({ x, name, kind, color }) => (
          <g key={name} transform={`translate(${x} ${APP.y})`}>
            <rect
              width={APP.width}
              height={APP.height}
              rx={36}
              fill={COLORS.surface}
              stroke={color}
              strokeWidth={5}
            />
            <ClientIcon kind={kind} x={APP.width / 2} y={110} scale={1.2} />
            <text
              x={APP.width / 2}
              y={236}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={800}
              fontSize={48}
              fill={COLORS.text}
            >
              {name}
            </text>
            {ORDERS.map(({ id }, i) => {
              // The mobile application receives what the other one has.
              const has =
                kind === "web"
                  ? 1
                  : Math.min(1, Math.max(0, answered * ORDERS.length - i));
              return (
                <g
                  key={id}
                  transform={`translate(30 ${282 + i * 104})`}
                  fontFamily={FONTS.mono}
                >
                  <rect
                    width={APP.width - 60}
                    height={86}
                    rx={16}
                    fill={COLORS.background}
                    stroke={COLORS.line}
                    strokeWidth={3}
                  />
                  <text
                    x={26}
                    y={57}
                    fontWeight={700}
                    fontSize={42}
                    fill={COLORS.text}
                    opacity={has}
                  >
                    {`#${id}`}
                  </text>
                  <rect
                    x={26}
                    y={33}
                    width={150}
                    height={20}
                    rx={8}
                    fill={COLORS.line}
                    opacity={1 - has}
                  />
                  <CheckBadge x={APP.width - 104} y={43} progress={has} />
                </g>
              );
            })}
          </g>
        ))}
        <Arrow
          y={REQUEST_Y}
          label="Solicitud"
          progress={progress(time, AT.request, AT.request + 0.7)}
        />
        <Arrow
          y={RESPONSE_Y}
          label="Respuesta"
          progress={progress(time, AT.response, AT.response + 0.6)}
          back
        />
        <g opacity={progress(time, AT.internet, AT.internet + 0.35)}>
          <rect
            x={340}
            y={1134}
            width={400}
            height={96}
            rx={48}
            fill={COLORS.surface}
            stroke={COLORS.brand}
            strokeWidth={5}
          />
          <text
            x={540}
            y={1198}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={48}
            fill={COLORS.text}
          >
            Internet
          </text>
          <path
            d="M 240 1090 V 1182 H 340 M 740 1182 H 840 V 1090"
            fill="none"
            stroke={COLORS.brand}
            strokeWidth={5}
          />
        </g>
      </Canvas>
      <SceneTitle delay={-1} fontSize={92}>
        ¿Cómo se comunican?
      </SceneTitle>
    </AbsoluteFill>
  );
};
