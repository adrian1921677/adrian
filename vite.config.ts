import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      // Paths are relative to the project root. The room plus two small static legal pages (/impressum, /datenschutz).
      input: {
        main: 'index.html',
        impressum: 'impressum/index.html',
        datenschutz: 'datenschutz/index.html',
      },
    },
  },
});
