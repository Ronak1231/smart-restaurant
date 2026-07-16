import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1B2E28",       // deep green-black — header, hero, dark text
        paper: "#FFF9F0",     // warm ivory — page background
        saffron: "#E8A33D",   // primary accent — CTAs, prices
        chili: "#C0392B",     // secondary accent — spicy tags, status
        clay: "#8B5E3C",      // muted brown — secondary text, borders
        sage: "#5C7A5C",      // veg indicator
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "6px",
      },
    },
  },
  plugins: [],
};
export default config;
