// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';  // ← C'est ce qui manquait

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),  // ← Plugin Tailwind v4 activé ici
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.js'],
    globals: true,
  },
});