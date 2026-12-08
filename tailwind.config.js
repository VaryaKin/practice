/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#7E57C2', // Фиолетовый (кнопки)
          hover: '#6A45A8',
          light: '#EDE7F6',
        },
        sidebar: {
          DEFAULT: '#4A2C7A', // Темно-фиолетовый (сайдбар)
          hover: '#5C3A91',
        },
        bgMain: '#F5F6F8', // Светло-серый фон
        status: {
          todo: '#FFD54F', // Желтый
          inProgress: '#4FC3F7', // Голубой
          done: '#81C784', // Зеленый
        },
        priority: {
          low: '#B0BEC5',
          medium: '#FFB74D',
          high: '#E57373',
          critical: '#E53935',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}