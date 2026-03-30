import type { Config } from "tailwindcss";

/**
 * 主令牌对齐岗位列表等多数 Stitch 页（code.html）。
 * TODO: 投递策略分析页使用 indigo 主色，该页保留页面级 class/覆盖，全局不替换为 indigo。
 */
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "surface-tint": "#0054d6",
        background: "#f9f9ff",
        error: "#ba1a1a",
        "primary-fixed-dim": "#b3c5ff",
        "on-surface": "#141b2b",
        "on-secondary": "#ffffff",
        "on-primary-fixed": "#001849",
        primary: "#0050cb",
        "surface-dim": "#d3daef",
        "on-background": "#141b2b",
        "inverse-on-surface": "#edf0ff",
        "surface-container-low": "#f1f3ff",
        "surface-container-high": "#e1e8fd",
        "on-surface-variant": "#424656",
        outline: "#727687",
        "on-secondary-container": "#294487",
        "error-container": "#ffdad6",
        "tertiary-container": "#cc4204",
        "tertiary-fixed": "#ffdbd0",
        "surface-container-lowest": "#ffffff",
        "on-tertiary": "#ffffff",
        "surface-container": "#e9edff",
        "on-primary": "#ffffff",
        "outline-variant": "#c2c6d8",
        "secondary-fixed-dim": "#b3c5ff",
        "on-error-container": "#93000a",
        "secondary-fixed": "#dae1ff",
        "on-secondary-fixed-variant": "#284386",
        "tertiary-fixed-dim": "#ffb59d",
        "on-tertiary-fixed-variant": "#832600",
        tertiary: "#a33200",
        "on-primary-fixed-variant": "#003fa4",
        "surface-container-highest": "#dce2f7",
        "primary-fixed": "#dae1ff",
        "inverse-primary": "#b3c5ff",
        "secondary-container": "#9bb4fe",
        secondary: "#425ca0",
        "on-tertiary-fixed": "#390c00",
        "primary-container": "#0066ff",
        "on-primary-container": "#f8f7ff",
        surface: "#f9f9ff",
        "on-error": "#ffffff",
        "inverse-surface": "#293040",
        "surface-bright": "#f9f9ff",
        "on-secondary-fixed": "#001849",
        "on-tertiary-container": "#fff6f4",
        "surface-variant": "#dce2f7",
      },
      fontFamily: {
        headline: ["var(--font-inter)", "PingFang SC", "sans-serif"],
        body: ["var(--font-inter)", "PingFang SC", "sans-serif"],
        label: ["var(--font-inter)", "PingFang SC", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.125rem",
        lg: "0.25rem",
        xl: "0.5rem",
        full: "0.75rem",
      },
    },
  },
  plugins: [],
};

export default config;
