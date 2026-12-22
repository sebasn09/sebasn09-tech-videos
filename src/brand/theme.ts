/** Shared visual identity of the SebasN09 series. */
export const COLORS = {
  background: "#0A0A0C",
  surface: "#141418",
  line: "#3A3A42",
  muted: "#8A8A94",
  text: "#FFFFFF",
  /** Brand red, measured from the logo. Also marks the new version. */
  brand: "#E80C1F",
  /** Current / stable version. */
  stable: "#D6D6DC",
  /** Reserved for errors, so they are never confused with the brand red. */
  warning: "#FFB020",
  /** Only for the environments of a Blue-Green deployment. */
  blue: "#3D8BFF",
  green: "#2FCB6B",
} as const;

export const FONTS = {
  sans: "Inter",
  mono: "JetBrains Mono",
} as const;

/** 1080x1920 areas that stay clear of the TikTok, Reels and Shorts UI. */
export const LAYOUT = {
  marginX: 90,
  headerY: 215,
  captionsTop: 1300,
  captionsHeight: 200,
} as const;

export type Version = "v1" | "v2";

export const VERSION_COLOR: Record<Version, string> = {
  v1: COLORS.stable,
  v2: COLORS.brand,
};
