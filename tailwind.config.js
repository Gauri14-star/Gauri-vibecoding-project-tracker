/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand:   { primary: '#5B5DC1', accent: '#6366F1' },
        surface: { page: '#F4F7FE', card: '#FFFFFF' },
        text:    { primary: '#1F2937', muted: '#6B7280' },
        type:    { feature: '#3B5BDB', bug: '#C2255C' },
        due:     { safe: '#2B8A3E', warning: '#B35C00', overdue: '#C92A2A', neutral: '#5B5F7A' },
        pastel:  { purple: '#7048E8', blue: '#3B5BDB', amber: '#FFC94D', pink: '#D6336C' },
      },
      fontFamily: {
        heading: ['Inter', 'sans-serif'],
        sans:    ['Inter', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
