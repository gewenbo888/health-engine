import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // deep biological ink — the dark, living substrate
        void: {
          950: "#04090b",
          900: "#07100f",
          800: "#0b1714",
          700: "#11201b",
          600: "#192c24",
          500: "#22382e",
        },
        // vital — emerald / mint: cells, metabolism, life itself (PRIMARY)
        vital: {
          600: "#13b87e",
          500: "#2fe0a0",
          400: "#5cebb8",
          300: "#93f3d1",
        },
        // pulse — coral / rose: the cardiovascular, blood, the beating signal
        pulse: {
          600: "#ef4d62",
          500: "#ff6f7d",
          400: "#ff95a1",
          300: "#ffbcc3",
        },
        // neuro — violet / periwinkle: brain, mind, nervous system
        neuro: {
          600: "#6e5cff",
          500: "#9d8cff",
          400: "#b7a9ff",
          300: "#d3caff",
        },
        // clinical — sky cyan: data, diagnostics, AI medicine, instruments
        clinical: {
          600: "#1ea0e0",
          500: "#42c8ff",
          400: "#77d9ff",
          300: "#a9e7ff",
        },
        // light text on void — cool warm-neutral
        ghost: {
          50: "#f3f8f5",
          100: "#e6efe9",
          200: "#c3d2c9",
          300: "#92a89b",
          500: "#637168",
          700: "#39443e",
        },
      },
      fontFamily: {
        display: ['"Sora"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Manrope"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        zh: ['"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        biocard: "inset 0 1px 0 rgba(147,243,209,0.07), 0 24px 60px -28px rgba(0,0,0,0.92)",
        glow: "0 0 40px -8px rgba(47,224,160,0.55)",
        glowclinical: "0 0 36px -8px rgba(66,200,255,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
