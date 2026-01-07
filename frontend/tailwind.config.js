/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        'ink_black': {
          DEFAULT: '#01161e',
          100: '#000406',
          200: '#00090c',
          300: '#010d12',
          400: '#011118',
          500: '#01161e',
          600: '#04597b',
          700: '#079cd8',
          800: '#45c6f9',
          900: '#a2e3fc'
        },
        'dark_teal': {
          DEFAULT: '#124559',
          100: '#040e12',
          200: '#071c24',
          300: '#0b2935',
          400: '#0f3747',
          500: '#124559',
          600: '#20799c',
          700: '#36a9d6',
          800: '#79c5e4',
          900: '#bce2f1'
        },
        'air_force_blue': {
          DEFAULT: '#598392',
          100: '#121a1d',
          200: '#24343a',
          300: '#354e57',
          400: '#476874',
          500: '#598392',
          600: '#769dab',
          700: '#99b6c0',
          800: '#bbced5',
          900: '#dde7ea'
        },
        'ash_grey': {
          DEFAULT: '#aec3b0',
          100: '#1f2a20',
          200: '#3e5441',
          300: '#5e7f61',
          400: '#83a386',
          500: '#aec3b0',
          600: '#bdcebf',
          700: '#cedbcf',
          800: '#dee7df',
          900: '#eff3ef'
        },
        'beige': {
          DEFAULT: '#eff6e0',
          100: '#384915',
          200: '#71912a',
          300: '#a4cc4e',
          400: '#c9e197',
          500: '#eff6e0',
          600: '#f2f8e6',
          700: '#f5f9ec',
          800: '#f8fbf2',
          900: '#fcfdf9'
        },
        // Theme colors
        primary: {
          DEFAULT: '#124559',
          foreground: '#eff6e0',
        },
        secondary: {
          DEFAULT: '#aec3b0',
          foreground: '#01161e',
        },
        accent: {
          DEFAULT: '#598392',
          foreground: '#01161e',
        },
        destructive: {
          DEFAULT: '#01161e',
          foreground: '#eff6e0',
        },
        background: '#eff6e0',
        foreground: '#01161e',
        muted: {
          DEFAULT: '#aec3b0',
          foreground: '#01161e',
        },
        card: {
          DEFAULT: '#eff6e0',
          foreground: '#01161e',
        },
        popover: {
          DEFAULT: '#eff6e0',
          foreground: '#01161e',
        },
        border: '#598392',
        input: '#598392',
        ring: '#124559',
      },
      backgroundImage: {
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}