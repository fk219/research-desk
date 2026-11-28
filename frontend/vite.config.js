import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const isE2E = mode === 'e2e'
  const apiTarget = isE2E
    ? 'http://localhost:3100'
    : process.env.VITE_API_PROXY || 'https://research-desk-api.onrender.com'

  return {
    plugins: [react(), tailwindcss()],
    // Force same-origin requests in E2E so the session cookie and the Vite
    // proxy both point at the local API, regardless of .env.local.
    define: isE2E ? { 'import.meta.env.VITE_API_URL': JSON.stringify('') } : {},
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom', 'react-redux', '@reduxjs/toolkit'],
            markdown: ['react-markdown'],
          },
        },
      },
    },
  }
})
