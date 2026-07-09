/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Excalidraw dark mode
        canvas: '#121212',
        surface: {
          DEFAULT: '#232329',
          raised: '#2e2e36',
          border: '#3d3d47',
        },
        ink: {
          DEFAULT: '#e8e8e8',
          dim: '#a0a0a8',
          faint: '#6e6e78',
        },
        brand: {
          DEFAULT: '#6965db',
          hover: '#5b57d1',
        },
        accent: {
          violet: '#6965db',
          blue: '#3b82f6',
          green: '#22c55e',
          orange: '#f97316',
          pink: '#ec4899',
          yellow: '#eab308',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.04), 0 8px 30px rgba(0,0,0,0.6)',
        'glow-violet': '0 0 18px rgba(105,101,219,0.35)',
        toolbar: '0 2px 12px rgba(0,0,0,0.45)',
      },
      fontFamily: {
        // UI chrome
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        // Diagram text — Excalidraw's Virgil
        hand: ['Virgil', 'Segoe Print', 'Comic Sans MS', 'cursive'],
      },
    },
  },
  plugins: [],
}
