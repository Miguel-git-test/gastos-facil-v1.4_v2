import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración de Vite para GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: '/gastos-facil-v1.4_v2/',  // esta línea es la clave
  server: {
    host: true
  }
})
