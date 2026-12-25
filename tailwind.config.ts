/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#1877F2",
          50: "#EEF5FE",
          100: "#DCEAFD",
          200: "#B9D5FB",
          600: "#1366D6",
          700: "#0F52AD",
        },
        navy: {
          DEFAULT: "#102A50",
          700: "#1B3A68",
          800: "#102A50",
          900: "#0A1C38",
        },
        ink: {
          DEFAULT: "#16233A",
          muted: "#44546E",
          soft: "#5B6B84",
        },
        line: "#E3E9F2",
        surface: "#F6F9FD",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "Segoe UI", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "Consolas", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,42,80,0.06), 0 8px 24px -12px rgba(16,42,80,0.18)",
        lift: "0 2px 4px rgba(16,42,80,0.08), 0 20px 40px -18px rgba(16,42,80,0.35)",
      },
      maxWidth: { prose: "68ch" },
    },
  },
  plugins: [],
};

export default config;
