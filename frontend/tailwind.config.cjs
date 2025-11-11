/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        turquoise: "#00BFA5",
        coral: "#FF7043",
        lavender: "#9FA8DA",
        charcoal: "#263238",
        lightgray: "#F5F5F5",
        whitepure: "#FFFFFF",
      },
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        inter: ["Inter", "sans-serif"],
      },
      boxShadow: {
        card: "0 6px 16px rgba(0, 0, 0, 0.08)",
      },
    },
  },
  plugins: [],
};
