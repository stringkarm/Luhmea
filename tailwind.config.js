/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F7F3EB',
          dark: '#EDE5D6',
          light: '#FBF9F4',
        },
        espresso: {
          DEFAULT: '#4B3028',
          deep: '#331F19',
          light: '#68453A',
        },
        coffee: {
          DEFAULT: '#8B5E3C',
          light: '#A67856',
          dark: '#6E482C',
        },
        caramel: {
          DEFAULT: '#C58B55',
          light: '#D9A776',
          dark: '#A8703D',
        },
        sage: {
          DEFAULT: '#A8B5A0',
          light: '#C2CEC0',
          dark: '#7F9176',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(75, 48, 40, 0.08)',
        card: '0 10px 30px -5px rgba(75, 48, 40, 0.1)',
        elevated: '0 20px 45px -10px rgba(75, 48, 40, 0.16)',
      },
    },
  },
  plugins: [],
};
