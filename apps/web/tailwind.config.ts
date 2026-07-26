import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0F1C1A",
          900: "#16302B",
          800: "#1F433C",
          700: "#2B5A50",
          600: "#3A7366",
        },
        brass: {
          300: "#E2C48A",
          400: "#D4AE63",
          500: "#C4953D",
          600: "#A67A2C",
        },
        mist: {
          50: "#F4F7F5",
          100: "#E7EEEA",
          200: "#D0DDD6",
        },
        clay: {
          500: "#C56B4A",
          600: "#A8553A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        lift: "0 18px 50px rgba(15, 28, 26, 0.12)",
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
        "mist-fade":
          "radial-gradient(ellipse 80% 60% at 20% 10%, rgba(212,174,99,0.22), transparent 55%), radial-gradient(ellipse 70% 50% at 90% 20%, rgba(58,115,102,0.18), transparent 50%), linear-gradient(160deg, #F4F7F5 0%, #E7EEEA 45%, #D9E5DF 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
