/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        archivo: ['"Syne"', 'sans-serif'],
        space: ['"JetBrains Mono"', 'monospace'],
        inter: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        'bg-primary': '#09090b',
        'bg-secondary': '#111114',
        'surface-card': '#141418',
        'surface-hover': '#1c1c22',
        'surface-active': '#24242c',
        'surface-float': '#18181d',
        'border-subtle': 'rgba(255, 255, 255, 0.08)',
        'border-medium': 'rgba(255, 255, 255, 0.16)',
        'border-strong': 'rgba(255, 255, 255, 0.32)',
        'text-primary': '#fafafa',
        'text-secondary': '#a1a1aa',
        'text-muted': '#71717a',
        'text-subtle': '#52525b',
        'accent-blue': '#2563eb',
        'accent-blue-hover': '#3b82f6',
        'accent-status': '#10b981',
        'accent-amber': '#f59e0b',
        brand: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          900: '#1e3a8a',
        },
        emergency: {
          critical: '#ef4444',
          high: '#f59e0b',
          medium: '#3b82f6',
          low: '#10b981',
          info: '#3b82f6',
        },
        control: {
          bg: '#09090b',
          card: '#141418',
          border: 'rgba(255, 255, 255, 0.08)',
          hover: '#1c1c22',
        }
      },
    },
  },
  plugins: [],
}
