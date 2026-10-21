/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nanyin-red': '#B71C1C',    // 传统朱红色 [cite: 30]
        'nanyin-gold': '#FFD700',   // 金色点缀 [cite: 30]
        'nanyin-black': '#2C2C2C',  // 墨黑色 [cite: 31]
        'nanyin-beige': '#F5F2E8',  // 宣纸米白 [cite: 31]
      },
      fontFamily: {
        'title': ['"Fangzheng Bangshu"', 'serif'], // 标题：方正榜书 [cite: 33]
        'body': ['"Source Han Serif"', 'serif'],  // 正文：思源宋体 [cite: 33]
      }
    },
  },
  plugins: [],
}