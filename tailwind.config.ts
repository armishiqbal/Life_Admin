import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "amber-pulse": "#f9a916",
        "lime-signal": "#a0f32f",
        "lavender-wash": "#c4bae3",
        "mustard-field": "#e1ca46",
        "sage-mist": "#9fc2c7",
        "khaki-paper": "#e5dfc8",
        "warm-canvas": "#f4f1ec",
        "pure-paper": "#ffffff",
        "pale-mist": "#e2e2e7",
        hairline: "#d2d1db",
        "ink-stone": "#27262b",
        charcoal: "#000000",
        ash: "#737170",
      },
      borderRadius: {
        card: "4px",
        pill: "9999px",
      },
      letterSpacing: {
        "heading-lg": "-0.84px",
        heading: "-0.51px",
        "heading-sm": "-0.3px",
      },
    },
  },
  plugins: [],
};
export default config;
