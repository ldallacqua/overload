import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import packageJson from './package.json' with { type: 'json' }

// Served from a sub-path on GitHub Pages ("/<repo>/"); "/" everywhere else.
const base = process.env.BASE_PATH ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Ask before updating so a new version never reloads mid-workout.
      registerType: 'prompt',
      pwaAssets: {
        config: true, // pwa-assets.config.ts
        overrideManifestIcons: true,
        injectThemeColor: false, // index.html + ThemeColorMeta handle it
      },
      manifest: {
        // Language-neutral: the manifest can't follow the app's language.
        name: 'Overload',
        short_name: 'Overload',
        description: 'Your workouts and load progression. Works offline.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        // Splash and title bar use the dark surface, which matches the icon.
        theme_color: '#070e0c',
        background_color: '#070e0c',
        categories: ['health', 'fitness', 'sports'],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    // Recharts and Motion's features load lazily. React and the router get their own long-lived chunk,
    // so an app update doesn't make phones download them again.
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ }],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
