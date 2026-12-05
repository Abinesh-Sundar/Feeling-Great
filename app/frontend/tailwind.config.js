/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#f4f7f5',
          100: '#e3ece6',
          200: '#c5d9cd',
          300: '#9bbfaa',
          400: '#6f9d83',
          500: '#4e8065',
          600: '#3b6650',
          700: '#305241',
          800: '#284235',
          900: '#22372d',
        },
        warm: {
          50: '#fdfcf9',
          100: '#f7f4ec',
          200: '#ede6d5',
        },
      },
    },
  },
  plugins: [],
};
