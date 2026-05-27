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
        surface: {
          DEFAULT: "#ffffff",
          muted: "#f0fdf4",
          border: "#bbf7d0",
        },
        brand: {
          DEFAULT: "#14532d",
          muted: "#166534",
          light: "#dcfce7",
          dark: "#052e16",
        },
        ink: {
          DEFAULT: "#14532d",
          muted: "#166534",
          faint: "#15803d",
        },
      },
      boxShadow: {
        card: "0 1px 4px 0 rgb(20 83 45 / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
