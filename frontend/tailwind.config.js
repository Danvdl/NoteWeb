/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'word-back': "url(https://eclipse-online.com/wp-content/uploads/ECI-Blog-headers-3-1.png)"
      },
    },
  },
  plugins: [],
}

