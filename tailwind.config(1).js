/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05070A',
          900: '#0B0F14',
          850: '#10151C',
          800: '#161C25',
          700: '#1E2733',
          600: '#2A3542',
          500: '#3D4A59',
          400: '#5C6B7C',
          300: '#8A97A6',
          200: '#B9C2CC',
          100: '#E4E8EC'
        },
        gold: {
          500: '#D4A94F',
          400: '#E3BE6E',
          300: '#EDD293'
        },
        teal: {
          500: '#2F8F7B',
          400: '#3FAD96'
        },
        rust: {
          500: '#C2543D'
        }
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.75rem'
      },
      boxShadow: {
        card: '0 4px 24px -6px rgba(0,0,0,0.45)',
        pop: '0 8px 32px -8px rgba(212,169,79,0.25)'
      }
    }
  },
  plugins: []
}
