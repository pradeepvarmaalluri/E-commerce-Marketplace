/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1976d2',
          light: '#42a5f5',
          dark: '#1565c0',
        },
        success: {
          DEFAULT: '#2e7d32',
          light: '#4caf50',
        },
        warning: {
          DEFAULT: '#ed6c02',
          light: '#ff9800',
        },
        error: {
          DEFAULT: '#d32f2f',
          light: '#f44336',
        },
        info: {
          DEFAULT: '#0288d1',
          light: '#2196f3',
        },
        surface: {
          DEFAULT: '#f8f9fa',
          light: '#f5f5f5',
          medium: '#e9ecef',
        },
        text: {
          primary: '#333333',
          secondary: '#666666',
          muted: '#999999',
          light: '#cccccc',
        },
        border: {
          DEFAULT: '#e0e0e0',
          light: '#f0f0f0',
          medium: '#d0d0d0',
        },
      },
      borderRadius: {
        'sm': '3px',
        'md': '8px',
        'lg': '16px',
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        '2xl': '48px',
      },
      fontFamily: {
        'sans': ['Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      fontWeight: {
        'normal': '400',
        'medium': '600',
        'bold': '700',
      },
      boxShadow: {
        'sm': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'md': '0 2px 8px rgba(0, 0, 0, 0.1)',
        'lg': '0 4px 16px rgba(0, 0, 0, 0.15)',
        'xl': '0 8px 32px rgba(0, 0, 0, 0.2)',
      },
      transitionDuration: {
        'fast': '0.2s',
        'normal': '0.3s',
        'slow': '0.5s',
      },
      zIndex: {
        'dropdown': '1000',
        'sticky': '1020',
        'fixed': '1030',
        'modal-backdrop': '1040',
        'modal': '1050',
        'popover': '1060',
        'tooltip': '1070',
      },
    },
  },
  plugins: [],
}