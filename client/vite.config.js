import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Autorise tous les hosts externes (ngrok, etc.)
    // Pour Vite récent, on utilise `true` au lieu de 'all'
    allowedHosts: true,
    proxy: {
      // Permet d'appeler simplement `/api/...` côté front,
      // même depuis ngrok, et de rediriger vers le backend local
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Proxy WebSocket Socket.io pour que le chat passe aussi via Vite/ngrok
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (err) => {
            // Connexions WS interrompues (tab close/reload) -> ignorer le bruit attendu.
            if (err?.code === 'ECONNABORTED' || err?.code === 'ECONNRESET') return
            console.error('[vite-proxy][socket.io]', err?.message || err)
          })
        },
      },
    },
  },
})
