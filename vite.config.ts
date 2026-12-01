/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Tests never talk to Google, even if .env.local contains a real key.
    env: { VITE_GOOGLE_MAPS_API_KEY: '', VITE_GOOGLE_MAP_ID: '' },
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
