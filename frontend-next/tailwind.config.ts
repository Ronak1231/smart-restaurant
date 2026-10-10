import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // "Noir & Gold" luxury palette (token names kept so existing components still work)
        ink: "#0E1512",       // near-black green — header, hero, dark surfaces, text
        paper: "#F6EFE2",     // warm ivory — page background
        saffron: "#C9A24B",   // antique gold — primary accent
        gold: { 300: "#E8CF8E", 400: "#D8B968", 500: "#C9A24B", 600: "#A8822F" },
        chili: "#B23A2E",     // deep red — prices, spicy
        clay: "#8A6A45",      // bronze — secondary text, borders
        sage: "#7C9A74",      // veg indicator / soft green
        forest: "#16241E",
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        accent: ['"Cormorant Garamond"', "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "8px",
        glass: "22px",
      },
      backgroundImage: {
        "gradient-hero":
          "radial-gradient(circle at 15% 20%, rgba(201,162,75,0.16), transparent 45%), radial-gradient(circle at 85% 0%, rgba(124,154,116,0.14), transparent 40%), linear-gradient(180deg, #0E1512 0%, #0A100D 100%)",
        "gradient-saffron": "linear-gradient(135deg, #E8CF8E 0%, #C9A24B 45%, #A8822F 100%)",
        "gradient-sage": "linear-gradient(135deg, #7C9A74 0%, #16241E 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(14, 21, 18, 0.14)",
        "glass-lg": "0 24px 70px rgba(14, 21, 18, 0.28)",
        lift: "0 18px 40px rgba(14, 21, 18, 0.22)",
        glow: "0 0 0 1px rgba(201,162,75,0.35), 0 10px 30px rgba(201,162,75,0.25)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        spin360: { to: { transform: "rotate(360deg)" } },
        scrollcue: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fade-in 0.8s ease-out both",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
        marquee: "marquee 40s linear infinite",
        "spin-slow": "spin360 22s linear infinite",
        scrollcue: "scrollcue 2s cubic-bezier(0.65,0,0.35,1) infinite",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
