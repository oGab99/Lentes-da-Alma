/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './partes/**/*.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        ink: 'var(--ink)',
        mut: 'var(--mut)',
        line: 'var(--line)',
        zone: 'var(--zone)',
        rec: 'var(--rec)',
        pink: 'var(--pink)',
        bad: 'var(--bad)',
        ok: 'var(--ok)',
        band: 'var(--band)',
        vf: 'var(--vf)',
        navy: '#1c3a6e',
        cinza: '#5a6377',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'Inter', 'sans-serif'],
        pdf: ['Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
