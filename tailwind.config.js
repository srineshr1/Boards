/** @type {import('tailwindcss').Config} */
// NOTE: the `colors` below mirror `src/lib/tokens.ts` (the single source of
// truth). Keep them identical — `src/lib/tokens.test.ts` guards the app side.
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
        // Resting elevation for floating chrome, with a subtle top highlight.
        chrome:
          '0 1px 2px rgba(0,0,0,0.30), 0 6px 20px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.05)',
        // Stronger elevation for menus, popovers, and drawers.
        overlay:
          '0 10px 34px rgba(0,0,0,0.60), 0 2px 8px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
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
      transitionTimingFunction: {
        'out-soft': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'translateY(-4px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 140ms cubic-bezier(0.16, 1, 0.3, 1)',
        'pop-in': 'pop-in 140ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slide-in-right 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-left': 'slide-in-left 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
      zIndex: {
        chrome: '30',
        overlay: '40',
        drawer: '50',
      },
    },
  },
  plugins: [],
}
