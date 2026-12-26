import { fileURLToPath } from 'node:url'
import Vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { VitePWA } from 'vite-plugin-pwa'
import VueDevTools from 'vite-plugin-vue-devtools'
import { defineConfig } from 'vitest/config'
import { pwa } from './scripts/pwa.mjs'

export default defineConfig({
  resolve: {
    alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
  plugins: [
    pwa(),
    VitePWA({
      manifest: false,
      injectRegister: false,
      registerType: 'prompt',
      strategies: 'generateSW',
      workbox: {
        globPatterns: ['**/*.{html,js,css,png,svg,json,woff2}'],
        globIgnores: ['social.png'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
      },
    }),
    Vue(),
    VueDevTools(),
    AutoImport({
      imports: ['vue', '@vueuse/core'],
      dts: true,
      dtsMode: 'overwrite',
      vueTemplate: true,
    }),
    Components({
      dts: true,
    }),
    UnoCSS(),
  ],
})
