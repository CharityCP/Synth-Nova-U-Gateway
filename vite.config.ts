import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import { isSecretSupabaseKey } from './src/lib/publicSupabaseKey';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(({ mode }) => {
  const browserEnv = loadEnv(mode, rootDir, 'VITE_');
  const unsafeBrowserVariable = Object.entries(browserEnv).find(
    ([name, value]) =>
      /(service.?role|secret|database.?password|db.?password)/i.test(name) ||
      isSecretSupabaseKey(value),
  )?.[0];

  if (unsafeBrowserVariable) {
    throw new Error(
      `Refusing to expose secret browser environment variable "${unsafeBrowserVariable}". Use public Supabase keys only; keep secrets on a trusted server.`,
    );
  }

  return {
    base: '/Synth-Nova-U-Gateway/',
    plugins: [react()],
    build: {
      rollupOptions: {
        input: {
          main: resolve(rootDir, 'index.html'),
          about: resolve(rootDir, 'about.html'),
          account: resolve(rootDir, 'account.html'),
        },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      clearMocks: true,
    },
  };
});
