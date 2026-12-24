/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#09090B',
          surface: '#111114',
          elevated: '#17171B',
          line: 'rgba(245, 243, 238, 0.09)',
        },
        ivory: {
          DEFAULT: '#F5F3EE',
          muted: '#A19E95',
          subtle: '#706D65',
        },
        gold: {
          DEFAULT: '#F59E0B',
          bright: '#FBBF24',
          deep: '#D97706',
          soft: 'rgba(245, 158, 11, 0.14)',
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'gold-sm': '0 10px 30px -12px rgba(245, 158, 11, 0.35)',
        'gold-lg': '0 24px 60px -20px rgba(245, 158, 11, 0.25)',
        'editorial': '0 24px 80px -24px rgba(0, 0, 0, 0.85)',
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'marquee-slow': 'marquee 56s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
