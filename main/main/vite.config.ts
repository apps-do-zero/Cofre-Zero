import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  // O site fica em https://apps-do-zero.github.io/cofre-zero/ (GitHub Pages).
  base: '/cofre-zero/',
  resolve: {
    alias: {
      src: resolve(__dirname, 'src'),
    },
  },
  plugins: [react()],
});
