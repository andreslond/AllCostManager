/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'olive-leaf': '#606c38',
        'black-forest': '#283618',
        'cornsilk': '#fefae0',
        'sunlit-clay': '#dda15e',
        'copperwood': '#bc6c25',
      },
      backgroundImage: {
        'radial-earth': 'radial-gradient(circle, #fefae0 0%, #dda15e 50%, #bc6c25 100%)',
      },
    },
  },
  plugins: [],
}