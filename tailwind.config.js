/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090909",
        surface: "#141418",
        "surface-card": "#17171d",
        "surface-light": "#22222b",
        brand: {
          gold: "#D6AD65",
          "gold-light": "#EAD196",
          "gold-dark": "#A87C2E",
          red: "#B51F32",
          "red-hover": "#D91B3E",
          "red-dark": "#7D1220",
          black: "#090909",
          charcoal: "#141418",
          cream: "#F5F1E9",
        },
      },
      fontFamily: {
        serif: ["Cinzel", "Playfair Display", "Georgia", "serif"],
        display: ["Playfair Display", "Georgia", "serif"],
        script: ["'Great Vibes'", "cursive"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 25px rgba(214, 173, 101, 0.25)",
        "gold-glow": "0 0 45px rgba(214, 173, 101, 0.4)",
        red: "0 0 25px rgba(181, 31, 50, 0.35)",
        card: "0 10px 30px -10px rgba(0, 0, 0, 0.8)",
      },
    },
  },
  plugins: [],
};
