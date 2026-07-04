export const COLORS = {
  primary: {
    DEFAULT: "#0267F0", // PulseLabs — electric blue
    50: "#E6F0FE",
    100: "#C0D8FD",
    200: "#81B1FB",
    300: "#428AF9",
    400: "#1474F5",
    500: "#0267F0",
    600: "#0253C4",
    700: "#013E96",
    800: "#012A68",
    900: "#00153A",
  },
  secondary: {
    DEFAULT: "#031743", // PulseLabs — deep navy
    50: "#E6E8F0",
    100: "#BFC5D8",
    200: "#7F8BB1",
    300: "#3F518A",
    400: "#0F2263",
    500: "#031743",
    600: "#021237",
    700: "#020E2A",
    800: "#01091D",
    900: "#00040F",
  },
  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
  },
} as const;

export const SHADOWS = {
  sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
} as const;

export const BREAKPOINTS = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
} as const;
