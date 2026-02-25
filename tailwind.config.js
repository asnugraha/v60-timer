/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // The app primarily uses the 'stone' and 'amber' palettes 
      // which are built into Tailwind CSS v3.0+
    },
  },
  plugins: [
    // This plugin provides the 'animate-in', 'fade-in', and 'zoom-in' 
    // classes used in the setup and brewing views.
    require("tailwindcss-animate"),
  ],
}
