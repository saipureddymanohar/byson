/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: { DEFAULT: '#1E242B', light: '#2A323B', soft: '#3A444F' },
        amber: { DEFAULT: '#C87D32', dark: '#9A5A18', pale: '#F3E3D0' },
        concrete: { DEFAULT: '#F7F8FA', dark: '#E8EBEF' },
        steel: '#5B6670',
        line: '#D9DEE4',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'Impact', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
