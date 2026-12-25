import { COLORS, FONTS } from "../../brand/theme";
import { AlertBadge } from "../../components/badges";
import {
  BROWSER_BAR,
  BrowserWindow,
  MockButton,
} from "../../components/BrowserWindow";
import { clickTime, Cursor, type CursorStop } from "../../components/Cursor";
import { progress, pulse } from "../../components/motion";

export const STORE = { x: 130, width: 820, height: 430 } as const;
const CENTER = STORE.width / 2;
const BUTTON_Y = 290;

/** The purchase that fails, the same in every scene. Inside an <svg>. */
export const StoreCheckout: React.FC<{
  readonly y: number;
  readonly time: number;
  /** Second in which the pointer reaches the button. */
  readonly pay: number;
  /** Second in which the error shows up. */
  readonly fails: number;
}> = ({ y, time, pay, fails }) => {
  const button: CursorStop = {
    x: STORE.x + CENTER + 40,
    y: y + BROWSER_BAR + BUTTON_Y,
    at: pay,
    click: true,
  };
  const clicked = clickTime(button);
  const failed = progress(time, fails, fails + 0.2);
  const waiting = time > clicked + 0.1;
  const text = {
    fontFamily: FONTS.sans,
    fontWeight: 700,
    fontSize: 42,
    fill: COLORS.text,
  };
  return (
    <g>
      <BrowserWindow
        {...STORE}
        y={y}
        url="tienda.example/checkout"
        color={failed > 0.5 ? COLORS.warning : COLORS.stable}
      >
        {failed < 1 ? (
          <g opacity={1 - failed}>
            <text
              {...text}
              x={CENTER}
              y={80}
              textAnchor="middle"
              fontWeight={800}
              fontSize={52}
            >
              Finalizar compra
            </text>
            <text {...text} x={150} y={176}>
              Total
            </text>
            <text
              {...text}
              x={STORE.width - 150}
              y={176}
              textAnchor="end"
              fontFamily={FONTS.mono}
            >
              $ 59,90
            </text>
            {waiting ? (
              <g transform={`translate(${CENTER} ${BUTTON_Y})`} fill="none">
                <circle r={34} stroke={COLORS.line} strokeWidth={9} />
                <path
                  d="M 0 -34 A 34 34 0 0 1 34 0"
                  stroke={COLORS.brand}
                  strokeWidth={9}
                  strokeLinecap="round"
                  transform={`rotate(${time * 540})`}
                />
              </g>
            ) : (
              <MockButton
                x={CENTER}
                y={BUTTON_Y}
                label="Pagar"
                pressed={pulse(time, clicked, 0.25)}
              />
            )}
          </g>
        ) : null}
        {failed > 0 ? (
          <g opacity={failed}>
            <g transform={`translate(${CENTER} 116) scale(2.4)`}>
              <AlertBadge x={0} y={0} progress={failed} />
            </g>
            <text
              {...text}
              x={CENTER}
              y={266}
              textAnchor="middle"
              fontSize={50}
            >
              No pudimos procesar tu pago
            </text>
            <text
              {...text}
              x={CENTER}
              y={322}
              textAnchor="middle"
              fontWeight={500}
              fontSize={38}
              fill={COLORS.stable}
            >
              Error al completar la compra
            </text>
          </g>
        ) : null}
      </BrowserWindow>
      <g opacity={1 - failed}>
        <Cursor
          time={time}
          stops={[{ x: button.x + 190, y: button.y + 60, at: 0 }, button]}
        />
      </g>
    </g>
  );
};
