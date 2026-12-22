import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import {
  BROWSER_BAR,
  BrowserWindow,
  MockButton,
} from "../../../components/BrowserWindow";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { clickTime, Cursor, type CursorStop } from "../../../components/Cursor";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { StackNode, type StackKind } from "../../../components/StackNode";
import { PyramidFocus } from "../PyramidFocus";

/** Seconds from the start of the scene. */
const FOCUS_ENDS = 2.8;
const BROWSER_ENTERS = 3.1; // "Simulan recorridos"

const BROWSER = { x: 130, y: 460, width: 820, height: 490 };
const inPage = (x: number, y: number) => ({
  x: BROWSER.x + x,
  y: BROWSER.y + BROWSER_BAR + y,
});

const LOGIN: CursorStop = { ...inPage(410, 350), at: 4.2, click: true };
const PRODUCT: CursorStop = { ...inPage(410, 250), at: 5.1, click: true };
const PAY: CursorStop = { ...inPage(410, 350), at: 6, click: true };
const STOPS: CursorStop[] = [
  { ...inPage(700, 380), at: 0 },
  LOGIN,
  PRODUCT,
  PAY,
  { ...inPage(750, 370), at: 7 },
];
const ACTIONS = [LOGIN, PRODUCT, PAY].map(clickTime);
/** The new page appears once the request has crossed the whole system. */
const RESPONSE = 0.32;

const STACK: { kind: StackKind; name: string }[] = [
  { kind: "ui", name: "Interfaz" },
  { kind: "api", name: "API" },
  { kind: "logic", name: "Lógica" },
  { kind: "database", name: "Datos" },
];
const STACK_NODE = { y: 1080, width: 176, height: 140 };
const stackX = (i: number) => 130 + i * 214.7;

const Heading: React.FC<{ children: string }> = ({ children }) => (
  <text
    x={410}
    y={82}
    textAnchor="middle"
    fontFamily={FONTS.sans}
    fontWeight={800}
    fontSize={48}
    fill={COLORS.text}
  >
    {children}
  </text>
);

const Field: React.FC<{ y: number; filled: number; dots: number }> = ({
  y,
  filled,
  dots,
}) => (
  <g>
    <rect
      x={150}
      y={y}
      width={520}
      height={66}
      rx={14}
      fill="none"
      stroke={COLORS.line}
      strokeWidth={4}
    />
    {new Array(dots).fill(0).map((_, i) => (
      <circle
        key={i}
        cx={184 + i * 26}
        cy={y + 33}
        r={7}
        fill={COLORS.stable}
        opacity={filled * dots > i ? 1 : 0}
      />
    ))}
  </g>
);

const Page: React.FC<{ index: number; time: number }> = ({ index, time }) => {
  if (index === 0) {
    return (
      <>
        <Heading>Inicia sesión</Heading>
        <Field y={122} filled={progress(time, 3.4, 3.7)} dots={11} />
        <Field y={208} filled={progress(time, 3.7, 4)} dots={8} />
        <MockButton
          x={410}
          y={350}
          label="Entrar"
          pressed={pulse(time, ACTIONS[0], 0.25)}
        />
      </>
    );
  }
  if (index === 1) {
    return (
      <>
        <Heading>Elige un producto</Heading>
        {[0, 1, 2].map((i) => {
          const selected = i === 1 && time > ACTIONS[1];
          return (
            <g key={i} transform={`translate(${70 + i * 235} 130)`}>
              <rect
                width={210}
                height={240}
                rx={18}
                fill={COLORS.background}
                stroke={selected ? COLORS.brand : COLORS.line}
                strokeWidth={selected ? 7 : 4}
              />
              <path
                d={
                  [
                    "M 65 60 H 145 V 140 H 65 Z",
                    "M 105 55 L 153 140 H 57 Z",
                    "M 105 55 A 45 45 0 1 0 105.1 55 Z",
                  ][i]
                }
                fill={i === 1 ? COLORS.brand : COLORS.muted}
              />
              <rect
                x={45}
                y={185}
                width={120}
                height={14}
                rx={7}
                fill={COLORS.stable}
              />
            </g>
          );
        })}
      </>
    );
  }
  if (index === 2) {
    return (
      <>
        <Heading>Pago</Heading>
        <Field y={122} filled={1} dots={16} />
        <Field y={208} filled={1} dots={5} />
        <MockButton
          x={410}
          y={350}
          label="Pagar"
          pressed={pulse(time, ACTIONS[2], 0.25)}
        />
      </>
    );
  }
  const confirmed = ACTIONS[2] + RESPONSE;
  return (
    <>
      <g transform="translate(410 170) scale(2.8)">
        <CheckBadge
          x={0}
          y={0}
          progress={progress(time, confirmed, confirmed + 0.4)}
        />
      </g>
      <text
        x={410}
        y={350}
        textAnchor="middle"
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={56}
        fill={COLORS.text}
      >
        Pedido confirmado
      </text>
    </>
  );
};

const URLS = ["login", "productos", "pago", "confirmacion"];

export const EndToEndTests: React.FC = () => {
  const time = useSeconds();
  const page = ACTIONS.filter((at) => time >= at + RESPONSE).length;
  const shown = progress(time, BROWSER_ENTERS - 0.1, BROWSER_ENTERS + 0.35);
  const finished = progress(time, 6.8, 7.2); // "dentro de la aplicación"

  return (
    <AbsoluteFill>
      <Canvas>
        <PyramidFocus level={2} lightsAt={0.6} leavesAt={FOCUS_ENDS} />
        <g opacity={shown} transform={`translate(0 ${(1 - shown) * 70})`}>
          <BrowserWindow {...BROWSER} url={`tienda.app/${URLS[page]}`}>
            <Page index={page} time={time} />
          </BrowserWindow>

          {/* Steps of the journey */}
          <path
            d="M 330 1010 H 750"
            stroke={COLORS.line}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d={`M 330 1010 H ${330 + 140 * page}`}
            stroke={COLORS.brand}
            strokeWidth={6}
            strokeLinecap="round"
          />
          {URLS.map((url, i) => (
            <circle
              key={url}
              cx={330 + i * 140}
              cy={1010}
              r={i === page ? 18 : 13}
              fill={i <= page ? COLORS.brand : COLORS.line}
            />
          ))}

          {/* Every step exercises the whole application. */}
          {[0, 1, 2].map((i) => (
            <Connection
              key={i}
              axis="horizontal"
              from={{
                x: stackX(i) + STACK_NODE.width,
                y: STACK_NODE.y + STACK_NODE.height / 2,
              }}
              to={{
                x: stackX(i + 1),
                y: STACK_NODE.y + STACK_NODE.height / 2,
              }}
            />
          ))}
          {STACK.map((node, i) => (
            <StackNode
              key={node.kind}
              {...STACK_NODE}
              {...node}
              x={stackX(i)}
              compact
              active={Math.max(
                finished,
                ...ACTIONS.map((at) => pulse(time, at + i * 0.08, 0.6)),
              )}
            />
          ))}
          <Cursor stops={STOPS} time={time} />
        </g>
      </Canvas>
      <SceneTitle delay={FOCUS_ENDS + 0.35} fontSize={86}>
        Pruebas end-to-end
      </SceneTitle>
    </AbsoluteFill>
  );
};
