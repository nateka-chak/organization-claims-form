// tailwind.config.cjs
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
   theme: {
    extend: {
      fontFamily: {
        gill: ["'Gill Sans MT'", "Gill Sans", "Calibri", "sans-serif"],
      },
    },
  },
  plugins: [],
};
