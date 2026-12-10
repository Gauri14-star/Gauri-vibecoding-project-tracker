/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
            colors: {
        brand:   { primary: '#6D28D9', accent: '#8B5CF6' },
        surface: { page: '#F7F7FB', card: '#FFFFFF' },
        text:    { primary: '#1F2937', muted: '#6B7280' },
        type:    { feature: '#2563EB', bug: '#E11D48' },
        due:     { safe: '#10B981', warning: '#F59E0B', overdue: '#DC2626', neutral: '#9CA3AF' },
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
