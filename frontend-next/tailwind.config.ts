import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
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
        glass: "20px",
      },
      backgroundImage: {
        "gradient-hero":
          "radial-gradient(circle at 15% 20%, rgba(232,163,61,0.18), transparent 45%), radial-gradient(circle at 85% 0%, rgba(92,122,92,0.20), transparent 40%), linear-gradient(180deg, #1B2E28 0%, #16241F 100%)",
        "gradient-saffron": "linear-gradient(135deg, #E8A33D 0%, #C0392B 100%)",
        "gradient-sage": "linear-gradient(135deg, #5C7A5C 0%, #1B2E28 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(27, 46, 40, 0.12)",
        "glass-lg": "0 20px 60px rgba(27, 46, 40, 0.18)",
        lift: "0 14px 30px rgba(27, 46, 40, 0.16)",
        glow: "0 0 0 1px rgba(232,163,61,0.25), 0 8px 24px rgba(232,163,61,0.20)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fade-in 0.6s ease-out both",
        float: "float 5s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
