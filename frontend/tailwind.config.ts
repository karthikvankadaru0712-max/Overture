import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#10151C",
          50: "#F4F5F6",
          100: "#E4E6E9",
          300: "#9AA3AD",
          500: "#4A5561",
          700: "#232C36",
          900: "#10151C",
        },
        paper: {
          DEFAULT: "#F7F5F0",
          dim: "#EFEBE2",
        },
        signal: {
          DEFAULT: "#FF7A33",
          dark: "#E4611E",
          light: "#FFE4D1",
        },
        match: {
          DEFAULT: "#1FAE87",
          light: "#D8F3EA",
        },
        hairline: "#D9D5C9",
        warn: "#C6501B",
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["\"IBM Plex Mono\"", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        lg: "14px",
      },
      boxShadow: {
        panel: "0 1px 0 rgba(16,21,28,0.04), 0 12px 32px -16px rgba(16,21,28,0.18)",
      },
      keyframes: {
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(2200%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "count-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "scan-line": "scan-line 4s linear infinite",
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
