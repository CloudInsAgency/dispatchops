/** Same theme the page used to configure inline for the Tailwind CDN script. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      /* Small phones. The hero headline needs one step below Tailwind's
         default `sm` (640px) or it overflows a 390px viewport. */
      screens: { xs: '420px' },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa',
          500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a',
        },
        /* Sampled from public/logo.png so the page, the favicon and
           the social card all agree on one palette. */
        brand: { navy: '#21518B', navyDark: '#1A4070', amber: '#F3BA5A', amberDark: '#C8912F' },
      },
    },
  },
  plugins: [],
};
