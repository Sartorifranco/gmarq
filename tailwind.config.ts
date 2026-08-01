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
        background: "var(--background)",
        foreground: "var(--foreground)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        sage: "var(--sage)",
        line: "var(--line)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      maxWidth: {
        editorial: "48rem",
        container: "75rem",
      },
      borderRadius: {
        architectural: "0.25rem",
      },
      boxShadow: {
        lift: "0 18px 40px rgba(23, 24, 24, 0.05)",
      },
    },
  },
  plugins: [],
};
export default config;
