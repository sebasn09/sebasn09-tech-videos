import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ORDERS } from "../api";
import { Note } from "../Note";
import { OrdersApp } from "../OrdersApp";

/** Points at each part of the first order, in "órdenes de servicio". */
const PARTS = [
  { x: 75, width: 180, name: "Número", at: 2.35 },
  { x: 275, width: 440, name: "Servicio y cliente", at: 2.65 },
  { x: 735, width: 270, name: "Estado", at: 2.95 },
];

/** The application that the rest of the episode uses. */
export const Example: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas opacity={progress(time, 0.15, 0.4)}>
        <OrdersApp
          y={460}
          before={ORDERS}
          loaded={progress(time, 0.5, 1.5, (t) => t)}
          slots={3}
          rowHeight={160}
        />
        {PARTS.map(({ x, width, name, at }) => (
          <g key={name} opacity={progress(time, at, at + 0.3)}>
            <path
              d={`M ${x + 6} 1046 H ${x + width - 6}`}
              stroke={COLORS.brand}
              strokeWidth={8}
              strokeLinecap="round"
            />
            <text
              x={x + width / 2}
              y={1108}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={42}
              fill={COLORS.text}
            >
              {name}
            </text>
          </g>
        ))}
        <Note y={1216} quiet fontSize={36} opacity={progress(time, 0.8, 1.1)}>
          Empresa y datos ficticios
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Órdenes de servicio</SceneTitle>
    </AbsoluteFill>
  );
};
