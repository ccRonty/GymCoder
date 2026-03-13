/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0c10",
        haze: "#f4f3ee",
        amber: "#ffb700",
        ember: "#ff6b35",
        steel: "#1f2937"
      },
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        body: ["Work Sans", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 12px 40px rgba(15, 23, 42, 0.18)"
      }
    }
  },
  plugins: []
};
