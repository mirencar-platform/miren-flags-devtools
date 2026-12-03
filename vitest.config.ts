import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@mirencar/flags-devtools-core': resolve(
        __dirname,
        'packages/core/src/index.ts',
      ),
      '@mirencar/flags-devtools': resolve(
        __dirname,
        'packages/react/src/index.ts',
      ),
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['packages/*/test/**/*.test.{ts,tsx}'],
    clearMocks: true,
    restoreMocks: true,
  },
});
