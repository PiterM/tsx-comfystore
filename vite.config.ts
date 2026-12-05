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
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Biblioteki w osobnym pliku: zmieniają się rzadko, więc zostają w pamięci przeglądarki.
          // "$initial" pomija te, których potrzebują tylko strony pobierane na żądanie.
          groups: [{ name: 'vendor', test: /node_modules/, tags: ['$initial'] }],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-utils/setup.ts',
    // Domyślnie Vitest zastępuje CSS pustym tekstem; test kontrastu czyta kolory z tego pliku
    css: { include: [/src\/index\.css/] },
  },
})
