/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gallery: '#F5F5F7',
        obsidian: '#111111',
        stone: { 150: '#E9E9EC', 250: '#D8D8DD' },
        brass: '#B8923F',
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: { wider2: '0.22em' },
      boxShadow: {
        studio: '0 30px 60px -30px rgba(17,17,17,0.35)',
        panel: '0 10px 40px -12px rgba(17,17,17,0.18)',
      },
    },
  },
  plugins: [],
}
