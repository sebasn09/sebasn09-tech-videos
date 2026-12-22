import { COLORS, FONTS } from "../brand/theme";
import { AlertBadge } from "./badges";

/** Ribbed box: a running container. Render inside an <svg>. */
export const ContainerBox: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly label?: string;
  readonly fontSize?: number;
  /** Red for the application, grey for a helper. */
  readonly color?: string;
}> = ({ x, y, width, height, label, fontSize = 34, color = COLORS.brand }) => {
  const ribs = label ? [10, 20] : [width / 4, width / 2];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={width} height={height} rx={8} fill={color} />
      <path
        d={[...ribs, ...ribs.map((rib) => width - rib)]
          .map((rib) => `M ${rib} 9 V ${height - 9}`)
          .join(" ")}
        stroke={COLORS.background}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.45}
      />
      {label ? (
        <text
          x={width / 2}
          y={height / 2 + fontSize * 0.36}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={fontSize}
          fill={COLORS.text}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const POD = { width: 230, height: 126 } as const;

/** Containers that help the application. */
export const HELPER_COLOR = "#5A5A66";

/** Pod with its containers. (x, y) is its top-left corner. In an <svg>. */
export const PodCard: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly name: string;
  readonly width?: number;
  /** A grey helper container next to the application. */
  readonly helper?: boolean;
  /** 0-1, how much of it has been created. */
  readonly progress?: number;
  /** 0-1, 1 when it can receive traffic. */
  readonly ready?: number;
  /** 0-1, something is wrong. */
  readonly alert?: number;
  /** 0-1, the pod no longer exists. */
  readonly lost?: number;
}> = ({
  x,
  y,
  name,
  width = POD.width,
  helper = false,
  progress = 1,
  ready = 1,
  alert = 0,
  lost = 0,
}) =>
  progress > 0 ? (
    <g
      transform={`translate(${x + width / 2} ${y + POD.height / 2}) scale(${0.7 + 0.3 * progress}) translate(${-width / 2} ${-POD.height / 2})`}
      opacity={progress}
    >
      <rect
        width={width}
        height={POD.height}
        rx={36}
        fill={COLORS.background}
        stroke={alert > 0.5 || lost > 0.5 ? COLORS.warning : COLORS.text}
        strokeWidth={4}
        strokeDasharray={ready < 0.5 || lost > 0.5 ? "10 10" : undefined}
      />
      <text
        x={width / 2}
        y={48}
        textAnchor="middle"
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={32}
        fill={lost > 0.5 ? COLORS.warning : COLORS.text}
      >
        {name}
      </text>
      <g opacity={(0.35 + 0.65 * ready) * (1 - lost)}>
        <ContainerBox
          x={width / 2 - (helper ? 86 : 50)}
          y={64}
          width={helper ? 82 : 100}
          height={42}
        />
        {helper ? (
          <ContainerBox
            x={width / 2 + 4}
            y={64}
            width={82}
            height={42}
            color={HELPER_COLOR}
          />
        ) : null}
      </g>
      <AlertBadge x={width - 6} y={0} progress={alert * 0.8} />
    </g>
  ) : null;

/** Machine of the cluster, where pods run. Render inside an <svg>. */
export const NodeFrame: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly name: string;
  readonly progress?: number;
}> = ({ x, y, width, height, name, progress = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={progress}>
    <rect
      width={width}
      height={height}
      rx={12}
      fill={COLORS.surface}
      stroke={COLORS.muted}
      strokeWidth={4}
    />
    <text
      x={20}
      y={42}
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={32}
      fill={COLORS.stable}
    >
      {name}
    </text>
    {[0, 1].map((i) => (
      <circle
        key={i}
        cx={width - 26 - i * 24}
        cy={31}
        r={6}
        fill={COLORS.muted}
      />
    ))}
  </g>
);

export const CLUSTER = { x: 75, width: 930 } as const;
const NODE = { gap: 20, width: 283, header: 58, podGap: 14 } as const;

/** Top-left corner of a pod, given its node (0-2) and its slot. */
export const podPosition = (nodesY: number, node: number, slot = 0) => ({
  x:
    CLUSTER.x +
    20 +
    node * (NODE.width + NODE.gap) +
    (NODE.width - POD.width) / 2,
  y: nodesY + NODE.header + slot * (POD.height + NODE.podGap),
});

/** Cluster with three nodes. The children go on top of them. In an <svg>. */
export const ClusterFrame: React.FC<{
  readonly y: number;
  readonly height: number;
  readonly nodesY: number;
  /** Pods that fit in each node, one above the other. */
  readonly slots?: number;
  readonly progress?: number;
  readonly nodesProgress?: readonly [number, number, number];
  readonly children?: React.ReactNode;
}> = ({
  y,
  height,
  nodesY,
  slots = 2,
  progress = 1,
  nodesProgress = [1, 1, 1],
  children,
}) => (
  <g opacity={progress}>
    <rect
      x={CLUSTER.x}
      y={y}
      width={CLUSTER.width}
      height={height}
      rx={32}
      fill="none"
      stroke={COLORS.stable}
      strokeWidth={4}
      strokeDasharray="18 12"
    />
    <text
      x={CLUSTER.x + 28}
      y={y + 48}
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={38}
      fill={COLORS.text}
    >
      Clúster
    </text>
    {nodesProgress.map((node, i) => (
      <NodeFrame
        key={i}
        x={CLUSTER.x + 20 + i * (NODE.width + NODE.gap)}
        y={nodesY}
        width={NODE.width}
        height={NODE.header + slots * (POD.height + NODE.podGap) + 6}
        name={`Nodo ${i + 1}`}
        progress={node}
      />
    ))}
    {children}
  </g>
);
