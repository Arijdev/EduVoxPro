import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-dominant)",
        surface: {
          DEFAULT: "var(--color-surface)",
          alt: "var(--color-surface-alt)",
          50: "var(--color-surface)",
          100: "var(--color-surface-alt)",
          200: "var(--color-border)",
          300: "var(--color-border-strong)",
          400: "var(--color-ink-subtle)",
        },
        border: {
          DEFAULT: "var(--color-border)",
          strong: "var(--color-border-strong)",
        },
        ink: {
          DEFAULT: "var(--color-ink)",
          muted: "var(--color-ink-muted)",
          subtle: "var(--color-ink-subtle)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          soft: "var(--color-accent-soft)",
          contrast: "var(--color-accent-contrast)",
          indigo: "var(--color-accent)",
          indigoHover: "var(--color-accent-hover)",
          cyan: "var(--color-highlight)",
          emerald: "var(--color-success)",
        },
        success: {
          DEFAULT: "var(--color-success)",
          hover: "var(--color-success-hover)",
          soft: "var(--color-success-soft)",
        },
        brand: {
          blue: "var(--color-accent)",
          sky: "var(--color-accent-bright)",
          green: "var(--color-success)",
          mint: "var(--color-success-bright)",
          indigo: "var(--color-accent)",
          cyan: "var(--color-highlight)",
          emerald: "var(--color-success)",
          violet: "var(--color-accent)",
          amber: "var(--color-warning)",
        },
        background: "var(--color-dominant)",
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Inter",
          "Plus Jakarta Sans",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      boxShadow: {
        "gloss-sm": "var(--shadow-gloss-sm)",
        "gloss-md": "var(--shadow-gloss-md)",
        "gloss-lg": "var(--shadow-gloss-lg)",
        "gloss-btn": "var(--shadow-btn-primary)",
        "gloss-btn-green": "var(--shadow-btn-success)",
        "card": "var(--shadow-gloss-md)",
        "card-hover": "var(--shadow-gloss-lg)",
      },
      animation: {
        "pulse-subtle": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 5s ease-in-out infinite",
        "sheen": "sheen 3.2s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        sheen: {
          "0%": { transform: "translateX(-120%) skewX(-18deg)" },
          "100%": { transform: "translateX(220%) skewX(-18deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
