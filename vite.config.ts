import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Esta configuración empaqueta todo el JS y CSS dentro del index.html
// para que sea compatible con Google Apps Script.
export default defineConfig({
  plugins: [
    react(),
    viteSingleFile()
  ],
  build: {
    target: 'esnext',
    assetsInlineLimit: 100000000, // Forzar inlining de assets
    chunkSizeWarningLimit: 100000000,
    cssCodeSplit: false, // CSS dentro del HTML
    brotliSize: false,
    rollupOptions: {
      inlineDynamicImports: true,
    },
  },
});