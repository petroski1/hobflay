import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E50914',
          dark: '#B20710',
          light: '#FF1F29',
        },
        background: {
          DEFAULT: '#0a0a0a',
          card: '#141414',
          elevated: '#1a1a1a',
          modal: '#181818',
        },
        surface: {
          DEFAULT: '#222222',
          hover: '#2d2d2d',
        },
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(to right, rgba(0,0,0,0.9) 30%, transparent 70%)',
        'gradient-bottom': 'linear-gradient(to top, #0a0a0a 0%, transparent 100%)',
        'gradient-card': 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      aspectRatio: {
        poster: '2/3',
        backdrop: '16/9',
      },
    },
  },
  plugins: [],
}

export default config
