/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark canvas / surfaces tuned to the ClickUp whiteboard reference
        canvas: '#0b0b0f',
        surface: {
          DEFAULT: '#15151c',
          raised: '#1c1c25',
          border: '#2a2a35',
        },
        ink: {
          DEFAULT: '#e7e7ee',
          dim: '#9a9aab',
          faint: '#62626f',
        },
        accent: {
          violet: '#a855f7',
          blue: '#3b82f6',
          green: '#22c55e',
          orange: '#f97316',
          pink: '#ec4899',
          yellow: '#eab308',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.04), 0 8px 30px rgba(0,0,0,0.6)',
        'glow-violet': '0 0 18px rgba(168,85,247,0.35)',
        toolbar: '0 10px 40px rgba(0,0,0,0.7)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
