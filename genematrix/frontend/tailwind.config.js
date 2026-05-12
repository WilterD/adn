/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0A0E14',
        'bg-secondary': '#151B26',
        'bg-tertiary': '#1E2530',
        'surface': '#252D3A',
        'border': '#2F3A4A',
        'text-primary': '#E8ECF1',
        'text-secondary': '#8B97A8',
        'text-muted': '#5C6773',
        'accent-green': '#00D9A5',
        'accent-blue': '#3B82F6',
        'accent-purple': '#A855F7',
        'accent-amber': '#F59E0B',
        'accent-red': '#EF4444',
        'accent-cyan': '#06B6D4',
      },
      fontFamily: {
        heading: ['JetBrains Mono', 'Fira Code', 'monospace'],
        body: ['Inter', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glass-hover': '0 12px 48px rgba(0, 0, 0, 0.4)',
        glow: '0 0 30px rgba(0, 217, 165, 0.4)',
        'glow-purple': '0 0 30px rgba(168, 85, 247, 0.4)',
        'glow-blue': '0 0 30px rgba(59, 130, 246, 0.4)',
      },
      animation: {
        'shimmer': 'shimmer 2s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.4s ease-out forwards',
        'slide-down': 'slide-down 0.4s ease-out forwards',
        'fade-in': 'fade-in 0.3s ease-out forwards',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 217, 165, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 217, 165, 0.6)' },
        },
        'slide-up': {
          from: { transform: 'translateY(100%)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-down': {
          from: { transform: 'translateY(-100%)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}