import { AbsoluteFill, Easing } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { mix, progress, pulse } from "../../../components/motion";
import { Note } from "../Note";
import { SERVICE, ServiceChain, serviceX } from "../ServiceChain";
import { STORE, StoreCheckout } from "../StoreCheckout";
import { ERROR_PEAK, SPANS } from "../telemetry";

const PAY = 0.3;
/** "está fallando" */
const FAILS = 1.05;
/** "en producción" */
const ALERT = 1.6;
/** "¿Cómo descubres qué está pasando?" */
const QUESTION = 3.1;

const STORE_Y = 380;
/** The store fills the screen until the alert needs the space. */
const CLOSE_UP = { scale: 1.15, y: 230 };
const ALERT_CARD = { x: 75, y: 850, width: 930, height: 150 };
const CHAIN_Y = 1040;

export const Incident: React.FC = () => {
  const time = useSeconds();
  const alert = progress(time, ALERT, ALERT + 0.35);
  const settled = progress(
    time,
    ALERT - 0.3,
    ALERT + 0.05,
    Easing.inOut(Easing.cubic),
  );
  const shock = progress(time, FAILS, FAILS + 0.55);
  const shake = 14 * (1 - shock) * Math.sin((time - FAILS) * 50);
  const middle = STORE_Y + STORE.height / 2;
  return (
    <AbsoluteFill>
      <Canvas>
        <g
          transform={`translate(${540 + (time > FAILS ? shake : 0)} ${middle + CLOSE_UP.y * (1 - settled)}) scale(${mix(CLOSE_UP.scale, 1, settled)}) translate(-540 ${-middle})`}
        >
          {shock > 0 && shock < 1 ? (
            <rect
              x={STORE.x - 50 * shock}
              y={STORE_Y - 50 * shock}
              width={STORE.width + 100 * shock}
              height={STORE.height + 100 * shock}
              rx={24 + 40 * shock}
              fill="none"
              stroke={COLORS.warning}
              strokeWidth={12}
              opacity={1 - shock}
            />
          ) : null}
          <StoreCheckout y={STORE_Y} time={time} pay={PAY} fails={FAILS} />
        </g>
        <g
          transform={`translate(${ALERT_CARD.x} ${ALERT_CARD.y + 50 * (1 - alert)})`}
          opacity={alert}
        >
          <rect
            width={ALERT_CARD.width}
            height={ALERT_CARD.height}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.warning}
            strokeWidth={5 + 5 * pulse(time, ALERT + 0.3, 0.8)}
          />
          <g transform="translate(88 76) scale(1.3)">
            <AlertBadge x={0} y={0} progress={alert} />
          </g>
          <text
            x={166}
            y={64}
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={46}
            fill={COLORS.text}
          >
            Alerta en producción
          </text>
          <text
            x={166}
            y={118}
            fontFamily={FONTS.sans}
            fontWeight={500}
            fontSize={40}
            fill={COLORS.stable}
          >
            Tasa de errores:
            <tspan dx={12} fontWeight={800} fill={COLORS.warning}>
              {ERROR_PEAK}
            </tspan>
          </text>
        </g>
        <ServiceChain
          y={CHAIN_Y}
          shown={(i) =>
            progress(time, QUESTION + i * 0.12, QUESTION + 0.3 + i * 0.12)
          }
        />
        {SPANS.map(({ name }, i) => {
          // The question goes over the services: any of them could be failing.
          const at = QUESTION + 0.7 + i * 0.3;
          const shown = progress(time, at, at + 0.2);
          return (
            <g
              key={name}
              transform={`translate(${serviceX(i) + SERVICE.width - 14} ${CHAIN_Y + 8}) scale(${shown})`}
            >
              <circle r={30} fill={COLORS.brand} />
              <text
                y={15}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={42}
                fill={COLORS.text}
              >
                ?
              </text>
            </g>
          );
        })}
        <Note opacity={alert} quiet fontSize={36}>
          Incidente y datos simulados
        </Note>
      </Canvas>
    </AbsoluteFill>
  );
};
