/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1C1C2E',
          light: '#252540',
          lighter: '#2E2E50',
        },
        gold: {
          DEFAULT: '#FFD700',
          dark: '#B8960C',
          light: '#FFE44D',
        },
        crimson: {
          DEFAULT: '#C0392B',
          dark: '#922B21',
          light: '#E74C3C',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
