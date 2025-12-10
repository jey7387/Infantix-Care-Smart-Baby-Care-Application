/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#22d3ee',
          dark: '#06b6d4',
        },
        background: {
          DEFAULT: '#0b1020',
          light: '#0f172a',
        },
        text: {
          primary: '#e5e7eb',
          secondary: '#9ca3af',
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

