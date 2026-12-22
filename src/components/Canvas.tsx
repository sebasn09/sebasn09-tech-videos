/** Full-frame SVG, so diagrams use composition coordinates. */
export const Canvas: React.FC<{
  readonly opacity?: number;
  readonly children: React.ReactNode;
}> = ({ opacity = 1, children }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", opacity }}
  >
    {children}
  </svg>
);
