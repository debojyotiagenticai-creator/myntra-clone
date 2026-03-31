/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        myntra: {
          pink: '#ff3f6c',
          'pink-dark': '#d4245b',
          orange: '#ff5722',
          green: '#14cda8',
          dark: '#282c3f',
          gray: '#535766',
          light: '#f5f5f6',
          border: '#d4d5d9',
          'text-light': '#94969f',
        },
      },
      fontFamily: {
        myntra: ['"Assistant"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
