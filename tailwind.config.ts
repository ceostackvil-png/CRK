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
        ivory: "#F8F7F4",
        warmwhite: "#F0EDE8",
        plum: "#21152F",
        obsidian: "#101014",
        royalpurple: "#7442B5",
        lavender: "#DCD2EB",
        charcoal: "#45434A",
        // Preserved semantic aliases for portal/admin continuity
        deepblack: "#101014",
        darkplum: "#21152F",
        deepviolet: "#582C93",
        softlavender: "#DCD2EB",
        pearl: "#F8F7F4",
        mutedgrey: "#6E6B75",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        telugu: ["var(--font-noto-telugu)", "var(--font-manrope)", "sans-serif"],
      },
      letterSpacing: {
        editorial: "-0.025em",
        widecaps: "0.18em",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
