import { Img, staticFile } from "remotion";

// Position of the mark inside the original 1254x1254 file.
const SOURCE = { size: 1254, x: 228, y: 414, width: 798, height: 390 };

/**
 * Original logo file, cropped to the mark. The file has a baked-in black
 * background, which "screen" blending removes on dark surfaces. Do not wrap it
 * in elements with opacity or transforms: they isolate the blending.
 */
export const BrandLogo: React.FC<{
  readonly width: number;
  readonly style?: React.CSSProperties;
}> = ({ width, style }) => {
  const scale = width / SOURCE.width;
  return (
    <div
      style={{
        ...style,
        width,
        height: SOURCE.height * scale,
        overflow: "hidden",
        mixBlendMode: "screen",
      }}
    >
      <Img
        name="SN logo"
        src={staticFile("brand/logo1.png")}
        style={{
          display: "block",
          maxWidth: "none",
          width: SOURCE.size * scale,
          height: SOURCE.size * scale,
          marginLeft: -SOURCE.x * scale,
          marginTop: -SOURCE.y * scale,
        }}
      />
    </div>
  );
};
