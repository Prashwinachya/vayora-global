import type { Config } from 'tailwindcss';

/**
 * VAYORA GLOBAL design tokens — derived directly from the brand logo.
 * Midnight Navy #101D32 · Champagne Gold #B18A48 · Warm Ivory #F5F1E9 · White
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F4F8',
          100: '#E2E7EF',
          200: '#C3CDDD',
          300: '#97A7C1',
          400: '#6A7E9E',
          500: '#4A5D7C',
          600: '#364862',
          700: '#25344A',
          800: '#182740',
          900: '#101D32',
          950: '#0A1322',
        },
        gold: {
          50: '#FBF7EF',
          100: '#F5EDDD',
          200: '#E9D9B8',
          300: '#DCC28F',
          400: '#C9A869',
          500: '#B18A48',
          600: '#9A7539',
          700: '#7C5D2E',
          800: '#5D4523',
          900: '#3F2F18',
        },
        ivory: {
          50: '#FDFCFA',
          100: '#FAF8F3',
          200: '#F5F1E9',
          300: '#EDE6DA',
          400: '#E0D6C4',
          500: '#CFC2AA',
        },
        /* Export experience palette — obsidian studio, forest emerald,
           metallic gold and a cool porcelain white. */
        obsidian: {
          DEFAULT: '#070908',
          700: '#111614',
          800: '#0B0F0D',
          900: '#070908',
          950: '#040504',
        },
        forest: {
          DEFAULT: '#0D281E',
          600: '#17452F',
          700: '#123527',
          800: '#0D281E',
          900: '#081A13',
        },
        metal: {
          DEFAULT: '#D4AF37',
          200: '#F5E9C2',
          300: '#F0DC9A',
          400: '#E3C566',
          500: '#D4AF37',
          600: '#B4912C',
          700: '#8E6C33',
        },
        porcelain: {
          DEFAULT: '#F8F9FA',
          100: '#FFFFFF',
          200: '#F8F9FA',
          300: '#E9ECEF',
          400: '#CED4DA',
          500: '#ADB5BD',
          600: '#6C757D',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      fontSize: {
        'display-sm': ['clamp(2rem, 5vw, 2.75rem)', { lineHeight: '1.08', letterSpacing: '-0.01em' }],
        'display-md': ['clamp(2.5rem, 6.5vw, 4rem)', { lineHeight: '1.04', letterSpacing: '-0.015em' }],
        'display-lg': ['clamp(3rem, 9vw, 6rem)', { lineHeight: '0.98', letterSpacing: '-0.02em' }],
      },
      letterSpacing: {
        brand: '0.22em',
        kicker: '0.32em',
        wide2: '0.14em',
      },
      maxWidth: {
        content: '1240px',
        prose2: '68ch',
      },
      borderRadius: {
        none: '0px',
        xs: '2px',
        sm: '3px',
        DEFAULT: '4px',
      },
      boxShadow: {
        soft: '0 18px 60px -32px rgba(16, 29, 50, 0.28)',
        lift: '0 30px 80px -40px rgba(16, 29, 50, 0.45)',
        gold: '0 20px 60px -30px rgba(177, 138, 72, 0.55)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.08)',
      },
      backgroundImage: {
        'navy-fade': 'linear-gradient(180deg, rgba(16,29,50,0) 0%, rgba(16,29,50,0.85) 60%, #101D32 100%)',
        'gold-sheen': 'linear-gradient(115deg, #8E6C33 0%, #B18A48 42%, #DCC28F 100%)',
        'ivory-fade': 'linear-gradient(180deg, #FFFFFF 0%, #F5F1E9 100%)',
        grain:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E\")",
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
        whip: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-160% 0' },
          '100%': { backgroundPosition: '260% 0' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1.04) translate3d(0,0,0)' },
          '100%': { transform: 'scale(1.16) translate3d(-1.5%, -1.5%, 0)' },
        },
        'plane-drift': {
          '0%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(6px,-5px,0)' },
          '100%': { transform: 'translate3d(0,0,0)' },
        },
        'trail-dash': {
          '0%': { strokeDashoffset: '220' },
          '100%': { strokeDashoffset: '0' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        marquee: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '100%': { transform: 'translate3d(-50%,0,0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.55' },
          '70%': { transform: 'scale(1.9)', opacity: '0' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 2.8s linear infinite',
        'ken-burns': 'ken-burns 22s ease-out both',
        'plane-drift': 'plane-drift 5s ease-in-out infinite',
        'trail-dash': 'trail-dash 2.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 6s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
