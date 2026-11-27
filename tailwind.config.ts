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
        // Strictly black, white and greys. Every grey used for text is ≥ 7:1 on white (WCAG AA+).
        taupe: {
          400: '#8C8C8C',
          500: '#6E6E6E',
          600: '#595959',
        },
        // Text scale
        brown: {
          400: '#595959',
          600: '#333333',
          700: '#1F1F1F',
          800: '#151515',
          900: '#111111',
        },
        // Former accent colours, mapped to greys so nothing on the site is coloured.
        sage: {
          100: '#F2F2F2',
          600: '#111111',
        },
        terracotta: {
          100: '#F2F2F2',
          500: '#595959',
        },
        coral: {
          100: '#F2F2F2',
          600: '#111111',
        },
      },
      fontFamily: {
        playfair: ['var(--font-playfair)', 'Georgia', 'Times New Roman', 'serif'],
        inter:    ['var(--font-inter)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        // Editorial scale: serif display, 17–18px body at line-height 1.6.
        'hero':    ['3.5rem',   { lineHeight: '1.08', letterSpacing: '-0.025em' }], // 56px
        'hero-sm': ['2.375rem', { lineHeight: '1.12', letterSpacing: '-0.02em' }],  // 38px
        'h2':      ['2.5rem',   { lineHeight: '1.15', letterSpacing: '-0.02em' }],  // 40px
        'h2-sm':   ['1.875rem', { lineHeight: '1.2',  letterSpacing: '-0.015em' }], // 30px
        'h3':      ['1.625rem', { lineHeight: '1.25', letterSpacing: '-0.01em' }],  // 26px
        'h3-sm':   ['1.375rem', { lineHeight: '1.3',  letterSpacing: '-0.01em' }],  // 22px
        'h4':      ['1.1875rem',{ lineHeight: '1.4' }],                             // 19px
        'h4-sm':   ['1.125rem', { lineHeight: '1.4' }],                             // 18px
        'lg-body': ['1.25rem',  { lineHeight: '1.6' }],                             // 20px
        'body':    ['1.0625rem',{ lineHeight: '1.6' }],                             // 17px (18px on desktop via .body-base)
        'sm-body': ['0.9375rem',{ lineHeight: '1.55' }],                            // 15px
        'caption': ['0.8125rem',{ lineHeight: '1.45' }],                            // 13px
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
