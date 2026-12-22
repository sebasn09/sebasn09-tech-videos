import { COLORS, FONTS } from "../../brand/theme";
import { AlertBadge, CheckBadge } from "../../components/badges";
import { Connection } from "../../components/Connection";
import { progress, pulse } from "../../components/motion";
import { Pipeline } from "../../components/Pipeline";

/** "riesgo crítico" */
const CRITICAL = 1.45;
/** "el pipeline puede detener" */
const BLOCKED = 2.6;
/** "hasta que sea corregido" */
const FIX = 4.95;
const RETRY = { start: 5.5, end: 6.15 };
/** It ends in the closing, where the result stays visible. */
const DEPLOY = { start: 6.35, end: 7 };

const CONTROLS = ["SAST", "SCA", "Imagen", "Secretos"];
const RISKY = 1;
const CHIP = { y: 900, width: 210, height: 96, gap: 30 };
const PANEL = { x: 75, y: 690, width: 930, height: 116 };

const lock = (open: boolean) =>
  `M -22 -4 H 22 V 28 H -22 Z M -14 -4 V -16 A 14 14 0 0 1 14 -16 ${open ? "" : "V -4"}`;

/**
 * Example of a gate: a critical risk blocks the deployment until it is fixed
 * and validated again. `time` is in seconds from the start of the gate scene.
 */
export const GateView: React.FC<{
  readonly time: number;
  /** Opacity of the controls below the result. */
  readonly details?: number;
}> = ({ time, details = 1 }) => {
  const critical = time >= CRITICAL && time < FIX + 0.3;
  const blocked = time >= BLOCKED && time < RETRY.start;
  const validated = time >= RETRY.end;
  const linear = (t: number) => t;
  const run =
    time < BLOCKED
      ? progress(time, 0.2, 0.8, linear) +
        0.85 * progress(time, 0.8, 1.9, linear)
      : 1 +
        progress(time, RETRY.start, RETRY.end, linear) +
        progress(time, DEPLOY.start, DEPLOY.end, linear);
  const state = [
    { at: 0, text: "Evaluando los controles", color: COLORS.stable },
    { at: CRITICAL, text: "Riesgo crítico detectado", color: COLORS.warning },
    { at: BLOCKED, text: "Despliegue bloqueado", color: COLORS.warning },
    { at: FIX, text: "Riesgo corregido", color: COLORS.text },
    { at: RETRY.start, text: "Validando de nuevo", color: COLORS.text },
    { at: RETRY.end, text: "Despliegue autorizado", color: COLORS.text },
  ]
    .filter(({ at }) => time >= at)
    .at(-1)!;
  const chipX = (i: number) => 75 + i * (CHIP.width + CHIP.gap);
  const emphasis = pulse(time, BLOCKED, 0.5) + pulse(time, 4.2, 0.5);
  return (
    <g>
      <Pipeline
        x={75}
        y={470}
        width={930}
        height={160}
        stages={["Build", "Controles", "Despliegue"]}
        run={run}
        blockedStage={blocked ? 1 : undefined}
      />
      <path
        d={`M 540 ${PANEL.y - 6} V 640`}
        stroke={state.color}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <g opacity={details}>
        {CONTROLS.map((name, i) => {
          const risky = i === RISKY && critical;
          const done = progress(time, 0.9 + i * 0.12, 1.3 + i * 0.12);
          const passed =
            i === RISKY ? progress(time, RETRY.end - 0.3, RETRY.end) : done;
          return (
            <g key={name}>
              <Connection
                from={{ x: chipX(i) + CHIP.width / 2, y: CHIP.y }}
                to={{
                  x: chipX(i) + CHIP.width / 2,
                  y: PANEL.y + PANEL.height,
                }}
                color={risky ? COLORS.warning : COLORS.text}
              />
              <rect
                x={chipX(i)}
                y={CHIP.y}
                width={CHIP.width}
                height={CHIP.height}
                rx={20}
                fill={COLORS.surface}
                stroke={risky ? COLORS.warning : COLORS.stable}
                strokeWidth={4}
              />
              <text
                x={chipX(i) + CHIP.width / 2}
                y={CHIP.y + 62}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={40}
                fill={risky ? COLORS.warning : COLORS.text}
              >
                {name}
              </text>
              <g
                transform={`translate(${chipX(i) + CHIP.width - 10} ${CHIP.y + 4}) scale(0.8)`}
              >
                {risky ? (
                  <AlertBadge
                    x={0}
                    y={0}
                    progress={
                      progress(time, CRITICAL, CRITICAL + 0.2) *
                      (1 - progress(time, FIX, FIX + 0.3))
                    }
                  />
                ) : (
                  <CheckBadge x={0} y={0} progress={passed} />
                )}
              </g>
            </g>
          );
        })}
        {/* The fix: a version without the known risk. */}
        <g opacity={progress(time, FIX, FIX + 0.25)}>
          <path
            d={`M ${chipX(RISKY) + CHIP.width / 2} 1068 V ${CHIP.y + CHIP.height + 12} m -12 14 l 12 -14 l 12 14`}
            fill="none"
            stroke={COLORS.text}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x={150}
            y={1070}
            width={780}
            height={90}
            rx={20}
            fill={COLORS.surface}
            stroke={COLORS.text}
            strokeWidth={4}
          />
          <text
            x={540}
            y={1128}
            textAnchor="middle"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={38}
            fill={COLORS.text}
          >
            {"lib-ejemplo 1.2 → 1.3"}
          </text>
        </g>
        <text
          x={540}
          y={1232}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={500}
          fontSize={38}
          fill={COLORS.stable}
          opacity={progress(time, 0.5, 0.8)}
        >
          Ejemplo: cada equipo define sus controles
        </text>
      </g>
      <g
        transform={`translate(540 ${PANEL.y + PANEL.height / 2}) scale(${1 + 0.03 * emphasis})`}
      >
        <rect
          x={-PANEL.width / 2}
          y={-PANEL.height / 2}
          width={PANEL.width}
          height={PANEL.height}
          rx={26}
          fill={COLORS.surface}
          stroke={state.color}
          strokeWidth={5}
        />
        <rect
          x={-PANEL.width / 2}
          y={-PANEL.height / 2}
          width={PANEL.width}
          height={PANEL.height}
          rx={26}
          fill={COLORS.warning}
          opacity={state.color === COLORS.warning ? 0.14 : 0}
        />
        <path
          transform="translate(-370 -4) scale(1.25)"
          d={lock(validated)}
          fill="none"
          stroke={state.color}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <text
          x={24}
          y={19}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={800}
          fontSize={54}
          letterSpacing={-1}
          fill={state.color}
        >
          {state.text}
        </text>
        <CheckBadge
          x={400}
          y={0}
          progress={progress(time, RETRY.end, RETRY.end + 0.4)}
        />
      </g>
    </g>
  );
};
