/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
      },
      colors: {
        background: '#04060c', // Dark blue/black slate
        foreground: '#f8fafc',
        primary: {
          DEFAULT: '#22c55e', // Neon Green
          foreground: '#000000',
        },
        secondary: {
          DEFAULT: '#3b82f6', // Neon Blue
          foreground: '#ffffff',
        },
        card: {
          DEFAULT: '#0a0d14', // Slightly lighter than background
          foreground: '#f8fafc',
        },
        border: '#1e293b',
      }
    },
  },
  plugins: [],
}
