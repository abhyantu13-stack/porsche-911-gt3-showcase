/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        dsk: '1280px',
      },
      colors: {
        canvas: '#FDFDFD',
        ink: {
          DEFAULT: '#191919',
          muted: '#24363F',
        },
        porsche: {
          red: '#D5001C',
          gold: '#CDA052',
          silver: '#E1E4E6',
          dark: '#0B0D0E',
          carbon: '#141719',
        }
      },
      fontFamily: {
        sans: ['Switzer', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Proto Mono"', '"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.05em',
        tighter: '-0.04em',
        tight: '-0.02em',
      },
      lineHeight: {
        14: '3.5rem',
        18: '4.5rem',
        20: '5rem',
      }
    },
  },
  plugins: [],
}
