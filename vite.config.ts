import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command, isPreview }) => ({
  // Project-pages subpath for production builds and for `vite preview`, which serves that build; root for `vite dev`.
  base: command === 'build' || isPreview ? '/mathdoku-online-calculator/' : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.ts'
  }
}));
