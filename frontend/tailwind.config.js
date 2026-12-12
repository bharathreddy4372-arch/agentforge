/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forge: {
          bg: '#0B0F19',
          panel: '#131A27',
          panelLight: '#1E293B',
          card: '#161F30',
          border: '#1F293D',
          borderLight: '#334155',
          accent: '#8B5CF6',
          accentGlow: 'rgba(139, 92, 246, 0.25)',
          cyan: '#22D3EE',
          cyanGlow: 'rgba(34, 211, 238, 0.25)',
          success: '#22C55E',
          warning: '#F59E0B',
          error: '#EF4444',
          text: '#F8FAFC',
          muted: '#94A3B8',
          subtle: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(34, 211, 238, 0.4)' },
          '50%': { boxShadow: '0 0 25px rgba(34, 211, 238, 0.8)' },
        },
        pulseViolet: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(139, 92, 246, 0.4)' },
          '50%': { boxShadow: '0 0 25px rgba(139, 92, 246, 0.8)' },
        },
        pulseError: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)' },
          '50%': { boxShadow: '0 0 25px rgba(239, 68, 68, 0.8)' },
        }
      },
      animation: {
        'glow-cyan': 'pulseGlow 2s infinite ease-in-out',
        'glow-violet': 'pulseViolet 2s infinite ease-in-out',
        'glow-error': 'pulseError 1.5s infinite ease-in-out',
      }
    },
  },
  plugins: [],
}
