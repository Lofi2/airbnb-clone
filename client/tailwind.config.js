/**
 * Tailwind theme encodes the Airbnb design system from ../design.md.
 * See decisions/0008-design-system-airbnb-tokens.md.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand & accent (Rausch is the single accent)
        primary: '#ff385c',
        'primary-active': '#e00b41',
        'primary-disabled': '#ffd1da',
        luxe: '#460479',
        plus: '#92174d',
        // Surface
        canvas: '#ffffff',
        'surface-soft': '#f7f7f7',
        'surface-strong': '#f2f2f2',
        // Hairlines & borders
        hairline: '#dddddd',
        'hairline-soft': '#ebebeb',
        'border-strong': '#c1c1c1',
        // Text
        ink: '#222222',
        body: '#3f3f3f',
        muted: '#6a6a6a',
        'muted-soft': '#929292',
        'on-primary': '#ffffff',
        // Semantic
        error: '#c13515',
        'error-hover': '#b32505',
        'legal-link': '#428bff',
      },
      fontFamily: {
        // Airbnb Cereal VF is licensed; Inter is the closest open substitute (per design.md)
        sans: [
          'Inter',
          '-apple-system',
          'system-ui',
          'Roboto',
          '"Helvetica Neue"',
          'sans-serif',
        ],
      },
      fontSize: {
        // [size, { lineHeight, letterSpacing }] — mirrors design.md typography scale
        'rating-display': ['64px', { lineHeight: '1.1', letterSpacing: '-1px', fontWeight: '700' }],
        'display-xl': ['28px', { lineHeight: '1.43', fontWeight: '700' }],
        'display-lg': ['22px', { lineHeight: '1.18', letterSpacing: '-0.44px', fontWeight: '500' }],
        'display-md': ['21px', { lineHeight: '1.43', fontWeight: '700' }],
        'display-sm': ['20px', { lineHeight: '1.2', letterSpacing: '-0.18px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '1.25', fontWeight: '600' }],
        'title-sm': ['16px', { lineHeight: '1.25', fontWeight: '500' }],
        'body-md': ['16px', { lineHeight: '1.5' }],
        'body-sm': ['14px', { lineHeight: '1.43' }],
        caption: ['14px', { lineHeight: '1.29', fontWeight: '500' }],
        'caption-sm': ['13px', { lineHeight: '1.23' }],
        badge: ['11px', { lineHeight: '1.18', fontWeight: '600' }],
        'micro-label': ['12px', { lineHeight: '1.33', fontWeight: '700' }],
        'uppercase-tag': ['8px', { lineHeight: '1.25', letterSpacing: '0.32px', fontWeight: '700' }],
        'button-md': ['16px', { lineHeight: '1.25', fontWeight: '500' }],
        'button-sm': ['14px', { lineHeight: '1.29', fontWeight: '500' }],
        'nav-link': ['16px', { lineHeight: '1.25', fontWeight: '600' }],
      },
      borderRadius: {
        // sm 8px buttons/inputs · md 14px cards · xl 32px category strip · full pills/orbs
        sm: '8px',
        md: '14px',
        xl: '32px',
      },
      spacing: {
        // 4px base scale already matches Tailwind; add the 64px section band
        section: '64px',
      },
      maxWidth: {
        content: '1280px',
        listing: '1080px',
      },
      boxShadow: {
        // The single elevation tier in the system (cards on hover, search bar, dropdowns)
        card: 'rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px 0, rgba(0,0,0,0.1) 0 4px 8px 0',
      },
      screens: {
        // design.md breakpoints
        tablet: '744px',
        desktop: '1128px',
        wide: '1440px',
      },
    },
  },
  plugins: [],
}
