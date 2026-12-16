/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#38765A',
          dark: '#244E3B',
          light: '#EBF3EF',
        },
        canvas: '#FAF9F6',
        sand: '#F0EDE5',
        ink: {
          DEFAULT: '#242521',
          muted: '#5A5C56',
        },
        hairline: '#E2DED4',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(36, 37, 33, 0.06)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
