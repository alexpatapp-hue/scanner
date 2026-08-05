import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Deliberately high-contrast palette — the app must pass its own
        // WCAG AA contrast checks (success criterion 1.4.3).
        brand: {
          DEFAULT: "#1d4ed8", // blue-700, contrast >= 4.5:1 on white
          dark: "#1e3a8a",
        },
        severity: {
          critical: "#991b1b", // red-800
          serious: "#9a3412", // orange-800
          moderate: "#854d0e", // yellow-800
          minor: "#3f3f46", // zinc-700
        },
      },
    },
  },
  plugins: [],
};

export default config;
