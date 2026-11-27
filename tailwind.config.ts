import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Black/dark scale — primary brand
        sand: {
          400: '#767676',
          500: '#404040',
          600: '#111111',
          700: '#000000',
          800: '#000000',
        },
        // White + near-white for section separation
        cream: {
          50:  '#FFFFFF',
          100: '#F7F7F7',
          200: '#EBEBEB',
        },
        // Taupe accents
        taupe: {
          400: '#C0AE9E',
          500: '#A89888',
          600: '#907870',
        },
        // Text scale
        brown: {
          400: '#6b6b6b',
          600: '#3d3d3d',
          700: '#2a2a2a',
          800: '#1a1a1a',
          900: '#000000',
        },
        // Sage — success / positive health
        sage: {
          100: '#D8EDD6',
          600: '#4A7C3F',
        },
        // Terracotta — warning
        terracotta: {
          100: '#F5E4DA',
          500: '#C4714A',
        },
        // Coral — error (soft)
        coral: {
          100: '#FDE6E0',
          600: '#C85A40',
        },
      },
      fontFamily: {
        playfair: ['var(--font-playfair)', 'Georgia', 'Times New Roman', 'serif'],
        inter:    ['var(--font-inter)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        // Refined scale: smaller, lighter display type with tighter tracking.
        'hero':    ['2.875rem', { lineHeight: '1.12', letterSpacing: '-0.025em' }], // 46px
        'hero-sm': ['2.125rem', { lineHeight: '1.15', letterSpacing: '-0.02em' }],  // 34px
        'h2':      ['2rem',     { lineHeight: '1.2',  letterSpacing: '-0.02em' }],  // 32px
        'h2-sm':   ['1.625rem', { lineHeight: '1.25', letterSpacing: '-0.015em' }], // 26px
        'h3':      ['1.375rem', { lineHeight: '1.3',  letterSpacing: '-0.01em' }],  // 22px
        'h3-sm':   ['1.25rem',  { lineHeight: '1.3',  letterSpacing: '-0.01em' }],  // 20px
        'h4':      ['1.125rem', { lineHeight: '1.4' }],                             // 18px
        'h4-sm':   ['1.0625rem',{ lineHeight: '1.4' }],                             // 17px
        'lg-body': ['1.0625rem',{ lineHeight: '1.65' }],                            // 17px
        'body':    ['0.9375rem',{ lineHeight: '1.65' }],                            // 15px
        'sm-body': ['0.8125rem',{ lineHeight: '1.55' }],                            // 13px
        'caption': ['0.6875rem',{ lineHeight: '1.45' }],                            // 11px
      },
      spacing: {
        '18': '4.5rem',
      },
      borderRadius: {
        'xl2': '0.625rem',
        'xl3': '0.875rem',
        'xl4': '1.125rem',
        'pill': '9999px',
      },
      boxShadow: {
        'card':       '0 1px 2px rgba(0,0,0,0.03)',
        'card-hover': '0 6px 20px rgba(0,0,0,0.06)',
        'btn-sand':   'none',
        'modal':      '0 24px 48px rgba(0,0,0,0.2)',
        'soft':       '0 2px 8px rgba(0,0,0,0.06)',
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #FFFFFF 0%, #FAFAFA 100%)',
        'gradient-sand': 'linear-gradient(90deg, #404040, #111111)',
        'gradient-sage': 'linear-gradient(90deg, #D8EDD6, #FFFFFF)',
      },
      keyframes: {
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        spin: {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease forwards',
        'shimmer': 'shimmer 1.5s infinite',
        'spin':    'spin 1s linear infinite',
      },
      maxWidth: {
        'content': '1200px',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
