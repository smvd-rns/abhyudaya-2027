import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0d1633',
          900: '#15234f',
          800: '#1b2d63',
          700: '#243b7a',
        },
        saffron: {
          400: '#f6a81c',
          500: '#ee7a1f',
          600: '#b8431a',
        },
        royal: {
          500: '#1D6AE5',
          600: '#1552B8',
        },
        cream: {
          50: '#fef6eb',
          100: '#f8e9d4',
        },
        ink: '#15234f',
        sun: '#f6a81c',
        rust: '#b8431a',
        abhyuday: {
          bg: '#fef6eb',
          soft: '#5a564d',
          rule: '#d8d2c3',
          card: '#f8e9d4',
          paper: '#fffbf5',
          orange: '#ee7a1f',
        },
      },
      fontFamily: {
        sans: ['"Montserrat"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        head: ['"Montserrat"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        old: ['"Montserrat"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        script: ['"Yellowtail"', '"Segoe Script"', 'cursive'],
        poster: ['"Poppins"', '"Montserrat"', 'sans-serif'],
        body: ['"Montserrat"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'abhyudaya-gradient':
          'linear-gradient(135deg, #f6a81c 0%, #ee7a1f 45%, #15234f 100%)',
        'abhyudaya-cta':
          'linear-gradient(135deg, #f6a81c 0%, #ee7a1f 55%, #b8431a 100%)',
        'abhyudaya-navy':
          'linear-gradient(145deg, #0d1633 0%, #15234f 58%, #243b7a 100%)',
      },
    },
  },
  plugins: [],
} satisfies Config;
