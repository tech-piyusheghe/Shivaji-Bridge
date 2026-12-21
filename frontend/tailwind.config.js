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
          50: '#fff8f1',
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
        },
        navy: {
          50: '#f1f5f9',
          100: '#e2e8f0',
          200: '#cbd5e1',
          600: '#334155',
          700: '#1e293b',
          800: '#132238',
          900: '#0b172a',
          950: '#070f1d',
        },
        gold: {
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#f5b82e',
          500: '#d99b1e',
          600: '#b47c11',
        },
        ivory: {
          50: '#fdfcf9',
          100: '#f9f6f0',
          200: '#f3ede2',
        }
      },
      fontFamily: {
        devanagari: ['"Mukta"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Mukta"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -4px rgba(11, 23, 42, 0.06), 0 2px 6px -2px rgba(11, 23, 42, 0.04)',
        'card-hover': '0 14px 32px -8px rgba(11, 23, 42, 0.12), 0 4px 12px -4px rgba(234, 88, 12, 0.14)',
        'saffron': '0 8px 24px -4px rgba(234, 88, 12, 0.28)',
        'navy': '0 12px 32px -6px rgba(11, 23, 42, 0.3)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.25s ease-out',
        slideUp: 'slideUp 0.35s ease-out',
      },
    },
  },
  plugins: [],
}
