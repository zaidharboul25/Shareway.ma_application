/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-purple': '#5B60EE',
        'brand-light': '#F3F0FF',
        'brand-accent': '#FF7A50',
        'brand-dark': '#2D2D2D',
      },
    },
  },
  plugins: [],
}
