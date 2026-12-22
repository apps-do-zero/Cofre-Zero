import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  // O site fica em https://apps-do-zero.github.io/Cofre-Zero/ (GitHub Pages).
  base: '/Cofre-Zero/',
  resolve: {
    alias: {
      src: resolve(__dirname, 'src'),
    },
  },
  plugins: [react()],
});
