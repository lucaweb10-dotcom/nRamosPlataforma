import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "var(--color-brand-primary)",
          hover: "var(--color-brand-hover)",
          secondary: "var(--color-brand-secondary)",
        },
        status: {
          success: "var(--color-status-success)",
          warning: "var(--color-status-warning)",
          error: "var(--color-status-error)",
          info: "var(--color-status-info)",
        },
        bg: {
          primary: "var(--color-bg-primary)",
          secondary: "var(--color-bg-secondary)",
        },
        surface: {
          card: "var(--color-surface-card)",
          soft: "var(--color-surface-soft)",
          hover: "var(--color-surface-hover)",
        },
        border: {
          card: "var(--color-border-card)",
        },
        text: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      fontWeight: {
        regular: "400",
        semibold: "600",
        bold: "700",
      },
      spacing: {
        0.5: "4px",
        1: "8px",
        2: "16px",
        3: "24px",
        4: "32px",
        6: "48px",
      },
    },
  },
  plugins: [],
};

export default config;
