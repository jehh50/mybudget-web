import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// `vite build --mode app` genera el paquete para Capacitor (lee .env.app y no incluye service worker)
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    VitePWA({
      disable: mode === 'app',
      registerType: 'autoUpdate',
      // El registro se hace a mano en main.tsx para omitirlo dentro de la app nativa
      injectRegister: null,
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Mis Cuentas',
        short_name: 'Mis Cuentas',
        description: 'Control de ingresos y egresos con tasa de cambio por registro.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#EEF3F1',
        theme_color: '#EEF3F1',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png}'],
        // Las llamadas al API nunca se sirven desde caché
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    // En desarrollo, las llamadas a /api van al backend local
    proxy: { '/api': 'http://localhost:3000' },
  },
}));
