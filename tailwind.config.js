/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand:   { primary: '#0E7490', accent: '#047857' },
        surface: { page: '#EEF3F8', card: '#FFFFFF' },
        text:    { primary: '#0F172A', muted: '#475569' },
        type:    { feature: '#0369A1', bug: '#BE123C' },
        due:     { safe: '#047857', warning: '#B45309', overdue: '#B91C1C', neutral: '#475569' },
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans:    ['Inter', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
