import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        plum: {
          50: "#FBF7FC",
          100: "#F5ECF6",
          200: "#E8D5EB",
          300: "#D2B2D8",
          400: "#B380BC",
          500: "#8F549A",
          600: "#6F397A",
          700: "#4B224B",
          800: "#391939",
          900: "#240F24",
          950: "#110C12",
        },
        gold: {
          300: "#E4CFA7",
          400: "#D4B07A",
          500: "#C6A26B",
          600: "#A8844F",
        },
        ivory: {
          50: "#FCFAF8",
          100: "#F6F2EE",
          200: "#EDE6DF",
        },
      },
      fontFamily: {
        sans: ["var(--font-arabic)", "var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "var(--font-arabic-serif)", "Georgia", "serif"],
        arabic: ["var(--font-arabic)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 12px 40px -12px rgba(75, 34, 75, 0.08)",
        "editorial-dark": "0 12px 40px -12px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
