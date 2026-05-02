/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#fff0f0',
          100: '#ffdddd',
          200: '#ffbcbc',
          300: '#ff8e8e',
          400: '#f95f5f',   // vibrant red — dark mode text/icons
          500: '#e02020',   // bright crimson — highlights
          600: '#9B1C1C',   // UoK Maroon — buttons, active states
          700: '#7D1515',   // hover state
          800: '#621010',   // active/pressed
          900: '#4A0B0B',   // dark backgrounds, deep accent
          950: '#2D0606',   // hero backgrounds, deepest tones
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':  'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',     opacity: '1' },
        },
        slideIn: {
          '0%':   { transform: 'translateX(-16px)', opacity: '0' },
          '100%': { transform: 'translateX(0)',      opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
