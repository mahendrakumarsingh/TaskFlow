/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#bc06f9",
        "background-light": "#f8f5f8",
        "background-dark": "#1e0f23",
        "neutral-light": "#f5f3f6",
        "neutral-dark": "#2a1a31",
        "accent-pink": "#f906e5",
      },
      fontFamily: {
        "display": ["Inter", "sans-serif"]
      },
      borderRadius: {"DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px"},
    },
  },
  plugins: [
    require('@tailwindcss/container-queries')
  ],
}