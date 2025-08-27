import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react() ,    tailwindcss(),
// ],
// })

export default defineConfig({
  plugins: [react(),   tailwindcss(),],
  server: {
    proxy: {
      "/socket.io": {
        target: "http://localhost:3000", // your backend
        ws: true,
        changeOrigin: true,
      },
    },
  },
});