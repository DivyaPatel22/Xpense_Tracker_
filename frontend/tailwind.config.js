export default {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#4f46e5',    // Poppy Indigo
        'brand-secondary': '#d946ef',  // Fuchsia Accent
        'brand-success': '#10b981',    // Emerald Green
        'brand-danger': '#f43f5e',     // Bright Rose
        'brand-warning': '#f97316',    // Bright Orange
        'brand-midnight': '#f8fafc',   // Light Slate Gray background
        'brand-surface': '#ffffff',    // Pure White
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
      },
    }
  },
  plugins: []
}