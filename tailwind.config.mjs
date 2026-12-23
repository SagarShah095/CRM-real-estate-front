/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--color-primary, #2563eb)",
          hover: "var(--color-primary-hover, #1d4ed8)",
          soft: "var(--color-primary-soft, #eff6ff)",
          border: "var(--color-primary-border, #bfdbfe)",
        },
        brand: {
          DEFAULT: "var(--color-primary, #2563eb)",
          bg: "var(--color-brand-bg, #f8fafc)",
          surface: "var(--color-brand-surface, #f1f5f9)",
          card: "var(--color-brand-card, #ffffff)",
          text: "var(--color-brand-text-main, #0f172a)",
          muted: "var(--color-brand-text-muted, #64748b)",
          border: "var(--color-brand-border, #e2e8f0)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
