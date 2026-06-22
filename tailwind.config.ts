import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0d0d0d",
        coal: "#171717",
        steel: "#2d2d2d",
        smoke: "#f3f3f1",
        gold: "#c8a45d",
        "gold-soft": "#ead9b2"
      },
      boxShadow: {
        premium: "0 18px 60px rgba(0,0,0,0.18)"
      }
    }
  },
  plugins: []
};

export default config;
