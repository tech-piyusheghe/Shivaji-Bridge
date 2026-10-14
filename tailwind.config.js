/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
          deep: '#e65100',
        },
        maroon: {
          800: '#6b1111',
          900: '#4a0b0b',
          950: '#2d0606',
        },
        gold: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      fontFamily: {
        devanagari: ['"Mukta"', '"Noto Sans Devanagari"', 'sans-serif'],
      },
      boxShadow: {
        'saffron': '0 4px 20px -2px rgba(249, 115, 22, 0.25)',
        'saffron-lg': '0 10px 30px -4px rgba(249, 115, 22, 0.35)',
        'maroon': '0 4px 20px -2px rgba(74, 11, 11, 0.3)',
      }
    },
  },
  plugins: [],
}
