/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Konfiguracja Vite + Vitest dla projektu React z TypeScriptem
// "defineConfig" pochodzi z "vitest/config", żeby pole "test" było poprawnie typowane
// "tailwindcss()" to oficjalny plugin Vite dla Tailwind CSS v4 - zastępuje
// konfigurację przez PostCSS (nie jest potrzebny postcss.config.js)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
