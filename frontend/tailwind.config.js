/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        phantom: {
          bg: '#080a0c',
          panel: '#0e1217',
          panelBorder: '#1c2530',
          accent: '#00ff66',
          accentDim: '#00b347',
          accentGlow: 'rgba(0, 255, 102, 0.15)',
          text: '#d1fae5',
          textMuted: '#64748b',
          crimson: '#ff2a4b',
          crimsonGlow: 'rgba(255, 42, 75, 0.2)',
          amber: '#f59e0b',
          amberGlow: 'rgba(245, 158, 11, 0.2)',
          cyan: '#06b6d4',
          purple: '#a855f7',
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'Monaco', 'monospace'],
      },
      animation: {
        'scanline': 'scanline 8s linear infinite',
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flicker': 'flicker 0.15s infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
      boxShadow: {
        'crt': 'inset 0 0 100px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 255, 102, 0.05)',
        'glow-green': '0 0 15px rgba(0, 255, 102, 0.3)',
        'glow-red': '0 0 15px rgba(255, 42, 75, 0.4)',
        'glow-amber': '0 0 15px rgba(245, 158, 11, 0.3)',
      }
    },
  },
  plugins: [],
}
