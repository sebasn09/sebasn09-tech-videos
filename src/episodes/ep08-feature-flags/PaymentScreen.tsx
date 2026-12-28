import { useId } from "react";
import { COLORS, FONTS } from "../../brand/theme";
import {
  BROWSER_BAR,
  BrowserWindow,
  MockButton,
} from "../../components/BrowserWindow";

const SCREEN = { x: 130, width: 820, height: 500 } as const;
const CENTER = SCREEN.width / 2;
const BODY = SCREEN.height - BROWSER_BAR;

const label = {
  fontFamily: FONTS.sans,
  fontWeight: 500,
  fontSize: 36,
  fill: COLORS.stable,
} as const;
const title = {
  textAnchor: "middle",
  fontFamily: FONTS.sans,
  fontWeight: 800,
  fontSize: 52,
  fill: COLORS.text,
} as const;

const Field: React.FC<{
  x: number;
  y: number;
  width: number;
  name: string;
}> = ({ x, y, width, name }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      width={width}
      height={76}
      rx={14}
      fill={COLORS.background}
      stroke={COLORS.muted}
      strokeWidth={3}
    />
    <text x={24} y={50} {...label}>
      {name}
    </text>
  </g>
);

const CurrentPayment: React.FC = () => (
  <g>
    <text x={CENTER} y={74} {...title}>
      Pago con tarjeta
    </text>
    <Field x={80} y={112} width={660} name="Número de tarjeta" />
    <Field x={80} y={206} width={318} name="Vencimiento" />
    <Field x={422} y={206} width={318} name="Código" />
    <rect
      x={CENTER - 130}
      y={318}
      width={260}
      height={76}
      rx={16}
      fill={COLORS.stable}
    />
    <text
      x={CENTER}
      y={369}
      {...label}
      textAnchor="middle"
      fontWeight={700}
      fill={COLORS.background}
    >
      Pagar
    </text>
  </g>
);

const NewPayment: React.FC = () => (
  <g>
    <rect width={SCREEN.width} height={BODY} fill={COLORS.surface} />
    <rect
      width={SCREEN.width}
      height={BODY}
      fill={COLORS.brand}
      opacity={0.14}
    />
    <text x={CENTER} y={74} {...title}>
      Pago en un toque
    </text>
    <g transform={`translate(${CENTER - 230} 112)`}>
      <rect width={460} height={170} rx={24} fill={COLORS.brand} />
      <rect x={34} y={32} width={62} height={44} rx={8} fill={COLORS.text} />
      <text x={34} y={134} {...label} fontWeight={700} fill={COLORS.text}>
        Tarjeta guardada
      </text>
    </g>
    <MockButton x={CENTER} y={356} width={460} label="Pagar ahora" />
  </g>
);

/** The page that customers see. `next` wipes to the new payment. In an <svg>. */
export const PaymentScreen: React.FC<{
  readonly y: number;
  readonly next: number;
}> = ({ y, next }) => {
  const clipId = useId();
  return (
    <BrowserWindow
      {...SCREEN}
      y={y}
      url="tienda.example/pago"
      color={next > 0.5 ? COLORS.brand : COLORS.stable}
    >
      <CurrentPayment />
      <clipPath id={clipId}>
        <rect width={SCREEN.width * next} height={BODY} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <NewPayment />
      </g>
      {next > 0 && next < 1 ? (
        <path
          d={`M ${SCREEN.width * next} 0 V ${BODY}`}
          stroke={COLORS.text}
          strokeWidth={8}
        />
      ) : null}
    </BrowserWindow>
  );
};
