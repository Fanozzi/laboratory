/// <reference types="vitest/config" />
import { configDefaults } from 'vitest/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/laboratory/' : '/',
  plugins: [react()],
  test: {
    exclude: [...configDefaults.exclude, 'tests/e2e/**', '.worktrees/**'],
    environment: 'jsdom',
    globals: true,
    css: true,
  }
} as any));
