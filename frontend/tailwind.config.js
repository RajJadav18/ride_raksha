/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // ── Brand Colors ─────────────────────────────────────────
      colors: {
        'rr-bg':        '#080808',
        'rr-bg2':       '#101010',
        'rr-bg3':       '#161616',
        'rr-surface':   '#1a1a1a',
        'rr-surface2':  '#222222',
        'rr-surface3':  '#2a2a2a',
        'rr-text':      '#f0ede8',
        'rr-text2':     '#a8a49e',
        'rr-text3':     '#5a5750',
        'rr-orange':    '#FF5E00',
        'rr-orange2':   '#cc4b00',
        'rr-chrome':    '#888888',
        'rr-chrome2':   '#c0bab2',
        'rr-green':     '#00c896',
        'rr-blue':      '#3b8bd4',
        'rr-red':       '#e24b4a',
        'rr-border':    'rgba(255,255,255,0.07)',
        'rr-border2':   'rgba(255,255,255,0.12)',
      },
      // ── Fonts ────────────────────────────────────────────────
      fontFamily: {
        'display': ['"Bebas Neue"', 'cursive'],
        'body':    ['"DM Sans"', 'sans-serif'],
        'mono':    ['"Space Mono"', 'monospace'],
      },
      // ── Font Sizes ───────────────────────────────────────────
      fontSize: {
        'hero':     ['clamp(64px,9vw,120px)', { lineHeight: '0.92', letterSpacing: '2px' }],
        'section':  ['clamp(40px,5vw,64px)',  { lineHeight: '1.0',  letterSpacing: '1px' }],
      },
      // ── Spacing ──────────────────────────────────────────────
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '100': '25rem',
        '112': '28rem',
        '128': '32rem',
      },
      // ── Animations ───────────────────────────────────────────
      animation: {
        'pulse-slow':    'pulse 3s ease-in-out infinite',
        'spin-slow':     'spin 8s linear infinite',
        'marquee':       'marquee 25s linear infinite',
        'marquee2':      'marquee2 25s linear infinite',
        'float':         'float 6s ease-in-out infinite',
        'glow':          'glow 2s ease-in-out infinite',
        'scroll-line':   'scrollLine 1.8s ease-in-out infinite',
        'gradient-shift':'gradientShift 4s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        marquee2: {
          '0%':   { transform: 'translateX(50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%, 100%': { opacity: '0.3' },
          '50%':      { opacity: '0.8' },
        },
        scrollLine: {
          '0%':        { transform: 'scaleY(0)', transformOrigin: 'top' },
          '50%':       { transform: 'scaleY(1)', transformOrigin: 'top' },
          '51%':       { transform: 'scaleY(1)', transformOrigin: 'bottom' },
          '100%':      { transform: 'scaleY(0)', transformOrigin: 'bottom' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':      { backgroundPosition: '100% 50%' },
        },
      },
      // ── Box Shadows ──────────────────────────────────────────
      boxShadow: {
        'orange':    '0 8px 24px rgba(255,94,0,0.3)',
        'orange-lg': '0 16px 40px rgba(255,94,0,0.4)',
        'orange-glow':'0 0 40px rgba(255,94,0,0.15)',
        'card':      '0 4px 24px rgba(0,0,0,0.4)',
        'card-lg':   '0 16px 48px rgba(0,0,0,0.6)',
        'inset-b':   'inset 0 -2px 0 rgba(255,94,0,1)',
      },
      // ── Border Radius ────────────────────────────────────────
      borderRadius: {
        'card': '4px',
        'pill': '999px',
      },
      // ── Background Images ────────────────────────────────────
      backgroundImage: {
        'grid-pattern':    "linear-gradient(rgba(255,94,0,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,94,0,0.03) 1px,transparent 1px)",
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-hero':   'radial-gradient(ellipse 80% 60% at 50% 50%, transparent 30%, rgba(8,8,8,0.6) 100%)',
        'orange-gradient': 'linear-gradient(135deg, #FF5E00, #ff9933)',
      },
      backgroundSize: {
        'grid': '60px 60px',
      },
      // ── Screen breakpoints ───────────────────────────────────
      screens: {
        'xs': '480px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      // ── Z-index ──────────────────────────────────────────────
      zIndex: {
        'splash':  '10000',
        'cursor':  '99999',
        'modal':   '5000',
        'notif':   '6000',
        'nav':     '1000',
      },
    },
  },
  plugins: [
    // Custom plugin for utilities
    function({ addUtilities, addComponents, theme }) {
      // ── Text gradient utility ────────────────────────────────
      addUtilities({
        '.text-gradient-orange': {
          'background':              'linear-gradient(135deg, #FF5E00, #ff9933)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip':         'text',
        },
        '.text-gradient-white': {
          'background':              'linear-gradient(135deg, #ffffff, #a8a49e)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip':         'text',
        },
        '.border-gradient': {
          'border-image':       'linear-gradient(135deg, #FF5E00, transparent) 1',
          'border-image-slice': '1',
        },
        '.bg-glass': {
          'background':        'rgba(26,26,26,0.8)',
          'backdrop-filter':   'blur(20px)',
          '-webkit-backdrop-filter': 'blur(20px)',
        },
        '.bg-glass-light': {
          'background':        'rgba(255,255,255,0.03)',
          'backdrop-filter':   'blur(10px)',
          '-webkit-backdrop-filter': 'blur(10px)',
        },
        '.cursor-none': { cursor: 'none !important' },
        '.scrollbar-none': {
          '-ms-overflow-style': 'none',
          'scrollbar-width':    'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },
      });

      // ── Reusable component classes ───────────────────────────
      addComponents({
        '.btn-rr': {
          display:         'inline-flex',
          alignItems:      'center',
          justifyContent:  'center',
          gap:             '8px',
          padding:         '9px 24px',
          fontSize:        '13px',
          fontWeight:      '500',
          letterSpacing:   '0.5px',
          borderRadius:    '3px',
          transition:      'all 0.2s ease',
          cursor:          'none',
          textDecoration:  'none',
        },
        '.btn-rr-primary': {
          background: '#FF5E00',
          color:      '#ffffff',
          border:     'none',
          '&:hover':  { background: '#cc4b00', transform: 'translateY(-1px)', boxShadow: '0 8px 24px rgba(255,94,0,0.3)' },
        },
        '.btn-rr-ghost': {
          background:  'transparent',
          color:       '#a8a49e',
          border:      '1px solid rgba(255,255,255,0.12)',
          '&:hover':   { borderColor: '#FF5E00', color: '#f0ede8' },
        },
        '.card-rr': {
          background:   '#1a1a1a',
          border:       '1px solid rgba(255,255,255,0.07)',
          borderRadius: '4px',
          transition:   'all 0.3s ease',
          '&:hover':    { borderColor: 'rgba(255,255,255,0.12)', transform: 'translateY(-4px)', boxShadow: '0 16px 40px rgba(0,0,0,0.4)' },
        },
        '.section-tag': {
          fontSize:      '11px',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          color:         '#FF5E00',
          fontFamily:    '"Space Mono", monospace',
          display:       'block',
          marginBottom:  '16px',
        },
        '.input-rr': {
          width:           '100%',
          padding:         '12px 16px',
          background:      '#2a2a2a',
          border:          '1px solid rgba(255,255,255,0.07)',
          borderRadius:    '3px',
          color:           '#f0ede8',
          fontSize:        '14px',
          outline:         'none',
          transition:      'border-color 0.2s',
          '&:focus':       { borderColor: '#FF5E00' },
          '&::placeholder':{ color: '#5a5750' },
        },
      });
    },
  ],
};
