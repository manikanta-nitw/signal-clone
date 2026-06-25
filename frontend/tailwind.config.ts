import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        signal: {
          light: "#ffffff",
          dark: "#0b0b0b",
          panel: "#f9f9f9",
          panelDark: "#161616",
          blue: "#3a76f0",
          blueDark: "#2a69ee",
          text: "#0b0b0b",
          textDark: "#e9e9e9",
          subtleText: "#626262",
          subtleTextDark: "#8e8e8e",
          hover: "#f1f1f1",
          hoverDark: "#202020",
          border: "#e9e9e9",
          borderDark: "#222222",
          chatBG: "#ece5dd",
        }
      },
    },
  },
  plugins: [],
};
export default config;