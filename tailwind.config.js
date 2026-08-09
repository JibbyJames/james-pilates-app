/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f6f8f6',
          100: '#eaf0ea',
          200: '#d7e2d7',
          300: '#b8ccb8',
          400: '#91ad92',
          500: '#6f8f71',
          600: '#567258',
          700: '#455a47',
          800: '#394a3a',
          900: '#303d31',
          950: '#19221a',
        },
        zenith: {
          bg: '#FAF8F5',
          card: '#FFFFFF',
          accent: '#E07A5F',
          muted: '#8D99AE',
          dark: '#2B2D42',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'scale-up': 'scaleUp 0.2s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleUp: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        }
      }
    },
  },
  plugins: [],
}
