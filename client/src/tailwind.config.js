/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sys-black': '#0f172a',
        'sys-dark': '#1e293b',
        'sys-accent': '#3b82f6',
        'sys-success': '#10b981',
        'sys-danger': '#ef4444',
        'sys-warn': '#f59e0b',
      },
      fontFamily: {
        'mono': ['"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}