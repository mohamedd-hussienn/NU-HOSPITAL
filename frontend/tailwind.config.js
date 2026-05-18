/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        clinic: {
          50: "#eef8ff",
          100: "#d9efff",
          500: "#1686d9",
          600: "#0e6fb8",
          700: "#0d5794",
          900: "#123855"
        }
      },
      boxShadow: {
        soft: "0 16px 40px rgba(15, 48, 88, 0.08)",
        panel: "0 8px 24px rgba(15, 48, 88, 0.07)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"]
      }
    }
  },
  plugins: []
};
