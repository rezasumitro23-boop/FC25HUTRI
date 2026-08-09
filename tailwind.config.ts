import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pitch: "#0a0a0c",
        panel: "#141418",
        blood: "#e11d2a",
        bloodDark: "#a30f1a",
        gold: "#f5c542",
        chalk: "#f5f5f7",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 30px rgba(225,29,42,0.35)",
        goldglow: "0 0 24px rgba(245,197,66,0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
