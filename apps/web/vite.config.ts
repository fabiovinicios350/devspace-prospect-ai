import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const API = 'http://127.0.0.1:8080';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Favicons vêm direto da identidade visual, sem cópia.
  publicDir: '../../identidade-visual/favicon',
  server: {
    port: 5173,
    strictPort: true,
    // Em desenvolvimento o navegador fala só com o Vite, que repassa para a API.
    // O Host é mantido (sem changeOrigin): o cookie de sessão e a origem continuam os do painel.
    proxy: { '/api': API, '/auth': API },
  },
  build: { outDir: 'dist', emptyOutDir: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.tsx', 'src/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts'],
  },
});
