import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "24px",
      screens: {
        xl: "1200px",
        "2xl": "1200px",
      },
    },
    extend: {
      colors: {
        // KrishiHaat palette (verified against the Stitch design system)
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        "primary-hover": "#163A2B",
        "primary-deep": "#122B20",
        "on-primary": "#FFFFFF",
        "on-primary-deep": "#FBF7EE",
        accent: {
          DEFAULT: "#F4A53A",
          tint: "#FFEEDE",
          foreground: "#1E2A24",
        },
        "on-accent": "#1E2A24",
        "on-accent-tint": "#663E00",
        cream: "#FBF7EE",
        "on-cream": "#1E2A24",
        surface: "#FFFFFF",
        "on-surface": "#1E2A24",
        "on-surface-muted": "#5E6B63",
        sage: {
          DEFAULT: "#E4EDDF",
          foreground: "#1E2A24",
        },
        "on-sage": "#1E2A24",
        danger: {
          DEFAULT: "#C4533C",
          tint: "#FFEDE9",
          foreground: "#842411",
        },
        success: {
          DEFAULT: "#214F3C",
          foreground: "#FFFFFF",
        },
        "info-tint": "#E8F1FA",
        "on-info-tint": "#1A4E8A",
        "neutral-tint": "#ECEAE4",
        "on-neutral-tint": "#4B524D",
        "orange-tint": "#FFECE0",
        "on-orange-tint": "#9A3B06",
        // shadcn/ui semantic variables (values set in globals.css)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "16px",
        lg: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "96px",
        "page-margin": "24px",
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta-sans)", "ui-sans-system", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        headline: ["var(--font-fraunces)", "Georgia", "serif"],
        title: ["var(--font-plus-jakarta-sans)", "ui-sans-system", "system-ui", "sans-serif"],
        body: ["var(--font-plus-jakarta-sans)", "ui-sans-system", "system-ui", "sans-serif"],
        label: ["var(--font-plus-jakarta-sans)", "ui-sans-system", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["52px", { lineHeight: "58px", letterSpacing: "-1px", fontWeight: "600" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "headline-lg": ["36px", { lineHeight: "44px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "headline-lg-mobile": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-md": ["24px", { lineHeight: "32px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "title-lg": ["20px", { lineHeight: "28px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "24px", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "24px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "20px", fontWeight: "400" }],
        "label-lg": ["15px", { lineHeight: "20px", fontWeight: "600" }],
        "label-md": ["13px", { lineHeight: "18px", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", fontWeight: "600" }],
      },
      boxShadow: {
        card: "0 8px 24px -6px rgba(31, 77, 58, 0.08)",
        "card-hover": "0 16px 36px -8px rgba(31, 77, 58, 0.14)",
      },
      transitionDuration: {
        "state-change": "150ms",
        "card-hover": "240ms",
        "image-zoom": "320ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "card-hover": "0ms",
        "image-zoom": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "card-hover": "cubic-bezier(0.2, 0, 0, 1)",
        "image-zoom": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
