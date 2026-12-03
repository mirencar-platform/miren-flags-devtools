import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@mirencar/flags-devtools-core': resolve(
        __dirname,
        '../../packages/core/src/index.ts',
      ),
      '@mirencar/flags-devtools': resolve(
        __dirname,
        '../../packages/react/src/index.ts',
      ),
    },
  },
});
