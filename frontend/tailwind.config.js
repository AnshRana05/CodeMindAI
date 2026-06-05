/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        dark: {
          50: "#f0f4ff", 100: "#dbe4ff", 200: "#bac8ff", 300: "#91a7ff",
          400: "#748ffc", 500: "#5c7cfa", 600: "#4c6ef5", 700: "#4263eb",
          800: "#3b5bdb", 900: "#364fc7", 950: "#0d1117",
        },
        surface: {
          50: "#f6f8fa", 100: "#e1e4e8", 200: "#d0d7de", 300: "#afb8c1",
          400: "#8b949e", 500: "#6e7681", 600: "#484f58", 700: "#30363d",
          800: "#21262d", 900: "#161b22", 950: "#0d1117",
        },
        accent: {
          blue: "#58a6ff", green: "#3fb950", orange: "#d29922",
          red: "#f85149", purple: "#bc8cff", cyan: "#39d2c0", yellow: "#e3b341",
          pink: "#f778ba", teal: "#56d4dd",
        },
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "'Fira Code'", "'Cascadia Code'", "monospace"],
        sans: ["'Inter'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
      animation: {
        "glow": "glow 2s ease-in-out infinite alternate",
        "glow-blue": "glowBlue 2s ease-in-out infinite alternate",
        "glow-purple": "glowPurple 2s ease-in-out infinite alternate",
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "slide-down": "slideDown 0.3s ease-out",
        "pulse-slow": "pulse 3s infinite",
        "shimmer": "shimmer 2.5s infinite linear",
        "float": "float 3s ease-in-out infinite",
        "spin-slow": "spin 8s linear infinite",
        "bounce-gentle": "bounceGentle 2s infinite",
        "scale-in": "scaleIn 0.3s ease-out",
        "slide-in-right": "slideInRight 0.3s ease-out",
        "gradient-xy": "gradientXY 15s ease infinite",
        "border-glow": "borderGlow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(88, 166, 255, 0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(88, 166, 255, 0.6), 0 0 40px rgba(88, 166, 255, 0.2)" },
        },
        glowBlue: {
          "0%": { boxShadow: "0 0 8px rgba(88, 166, 255, 0.2)" },
          "100%": { boxShadow: "0 0 25px rgba(88, 166, 255, 0.5), 0 0 50px rgba(88, 166, 255, 0.15)" },
        },
        glowPurple: {
          "0%": { boxShadow: "0 0 8px rgba(188, 140, 255, 0.2)" },
          "100%": { boxShadow: "0 0 25px rgba(188, 140, 255, 0.5), 0 0 50px rgba(188, 140, 255, 0.15)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        bounceGentle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        slideInRight: {
          "0%": { transform: "translateX(10px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        slideDown: {
          "0%": { transform: "translateY(-10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        gradientXY: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        borderGlow: {
          "0%": { borderColor: "rgba(88, 166, 255, 0.3)" },
          "100%": { borderColor: "rgba(188, 140, 255, 0.5)" },
        },
      },
      backgroundSize: {
        "200%": "200% 100%",
      },
    },
  },
  plugins: [],
};
