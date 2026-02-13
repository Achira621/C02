/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nothing-red': '#D71921',
        'nothing-black': '#0e0e0e', // Slightly off-black for depth
        'nothing-gray': '#2a2a2a',
      },
      backgroundImage: {
        'noise': "url('https://grainy-gradients.vercel.app/noise.svg')",
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'spin-slow': 'spin 10s linear infinite',
        'zoom-in': 'zoom-in 0.3s ease-out',
        'particle-rise': 'particle-rise 1s ease-out forwards',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'zoom-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'particle-rise': {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(-20px)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}