import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { pointOnLink } from "../../../components/geometry";
import { mix, progress, pulse } from "../../../components/motion";
import {
  SERVER_HEIGHT,
  SERVER_WIDTH,
  ServerNode,
} from "../../../components/ServerNode";

/** "una vulnerabilidad" */
const FLAW = 1.36;
/** "llegara a producción" */
const DEPLOY = 2.45;
const ARRIVES = 3.14;
/** "sin que nadie" */
const UNSEEN = 3.67;
/** "la detectara?" */
const ALERT = 4.6;

const RELEASE = { x: 390, y: 430, width: 300, height: 190 };
const SERVERS = [174, 447, 720];
const SERVER_Y = 780;
const FROM = { x: 540, y: RELEASE.y + RELEASE.height };

const Flaw: React.FC<{ x: number; y: number; scale: number }> = ({
  x,
  y,
  scale,
}) => (
  <rect
    x={-14}
    y={-14}
    width={28}
    height={28}
    rx={5}
    transform={`translate(${x} ${y}) rotate(45) scale(${scale})`}
    fill={COLORS.warning}
  />
);

/** A flaw travels inside a normal release, and nobody sees it in time. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  const flaw = progress(time, FLAW, FLAW + 0.3);
  const trip = progress(time, DEPLOY, ARRIVES, (t) => t);
  const alert = progress(time, ALERT, ALERT + 0.25);
  const target = (x: number) => ({ x: x + SERVER_WIDTH / 2, y: SERVER_Y });
  const travelling = pointOnLink(FROM, target(SERVERS[1]), trip);
  return (
    <AbsoluteFill>
      <Canvas>
        {SERVERS.map((x) => (
          <Connection key={x} from={FROM} to={target(x)} />
        ))}
        <rect
          x={110}
          y={740}
          width={860}
          height={400}
          rx={30}
          fill="none"
          stroke={alert > 0.5 ? COLORS.warning : COLORS.line}
          strokeWidth={4}
        />
        <text
          x={540}
          y={1112}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={44}
          fill={COLORS.text}
        >
          Producción
        </text>
        {SERVERS.map((x, i) => (
          <ServerNode
            key={x}
            x={x}
            y={SERVER_Y}
            from="v1"
            to="v2"
            swap={progress(time, ARRIVES, UNSEEN, (t) => t)}
            activity={pulse((time + i * 0.3) % 0.9, 0, 0.9)}
            alert={progress(time, ALERT + i * 0.1, ALERT + 0.2 + i * 0.1)}
          />
        ))}
        {/* It stays inside the new version, without any warning. */}
        {time >= ARRIVES
          ? SERVERS.map((x) => (
              <Flaw
                key={x}
                x={x + SERVER_WIDTH / 2}
                y={SERVER_Y + SERVER_HEIGHT - 92}
                scale={
                  0.65 * progress(time, UNSEEN - 0.2, UNSEEN) +
                  0.2 * pulse(time % 0.6, 0) * alert
                }
              />
            ))
          : null}

        <g opacity={progress(time, 0.05, 0.35)}>
          <rect
            {...RELEASE}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.brand}
            strokeWidth={5}
          />
          <text
            x={540}
            y={496}
            textAnchor="middle"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={56}
            fill={COLORS.text}
          >
            v2
          </text>
          {[0, 1].map((row) => (
            <rect
              key={row}
              x={440}
              y={530 + row * 38}
              width={mix(0, [200, 120][row], progress(time, 0.3, 1))}
              height={12}
              rx={6}
              fill={COLORS.muted}
            />
          ))}
          <Flaw x={612} y={574} scale={flaw + 0.5 * pulse(time, FLAW, 0.8)} />
        </g>
        <g opacity={flaw}>
          <path
            d="M 640 574 H 716"
            stroke={COLORS.warning}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <text
            x={730}
            y={586}
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={36}
            fill={COLORS.warning}
          >
            Vulnerabilidad
          </text>
        </g>
        {trip > 0 && trip < 1 ? (
          <>
            {[SERVERS[0], SERVERS[2]].map((x) => {
              const point = pointOnLink(FROM, target(x), trip);
              return <Flaw key={x} {...point} scale={1.1} />;
            })}
            <Flaw {...travelling} scale={1.1} />
          </>
        ) : null}

        <g
          transform="translate(540 1202)"
          opacity={progress(time, UNSEEN, UNSEEN + 0.2)}
        >
          <rect
            x={-300}
            y={-38}
            width={600}
            height={76}
            rx={38}
            fill={COLORS.surface}
            stroke={alert > 0.5 ? COLORS.warning : COLORS.line}
            strokeWidth={4}
          />
          <g transform="translate(-246 2) scale(0.7)">
            <AlertBadge x={0} y={0} progress={alert} />
          </g>
          <text
            y={14}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={40}
            fill={alert > 0.5 ? COLORS.warning : COLORS.stable}
          >
            {alert > 0.5 ? "Alerta en producción" : "Sin avisos previos"}
          </text>
        </g>
      </Canvas>
    </AbsoluteFill>
  );
};
