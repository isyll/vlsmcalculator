import type { Config } from 'tailwindcss'
import tailwindcssAnimate from 'tailwindcss-animate'

const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        background: color('background'),
        surface: color('surface'),
        muted: {
          DEFAULT: color('muted'),
          foreground: color('muted-foreground'),
        },
        foreground: color('foreground'),
        border: color('border'),
        accent: {
          DEFAULT: color('accent'),
          foreground: color('accent-foreground'),
        },
        warn: color('warn'),
        danger: color('danger'),
      },
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config
