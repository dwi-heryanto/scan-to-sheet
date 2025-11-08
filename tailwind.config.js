/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4285F4',
          dark: '#8AB4F8',
        },
        secondary: {
          DEFAULT: '#34A853',
          dark: '#81C995',
        },
        error: {
          DEFAULT: '#EA4335',
          dark: '#F28B82',
        },
        warning: {
          DEFAULT: '#FBBC04',
          dark: '#FDD663',
        },
        success: {
          DEFAULT: '#34A853',
          dark: '#81C995',
        },
      },
    },
  },
  plugins: [],
};
