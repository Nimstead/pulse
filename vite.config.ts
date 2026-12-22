import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  base: '/',
  plugins: [svelte()],
  // Latin fonts travel inside the CSS: company web filters return 403 for separate .woff2 files.
  build: { assetsInlineLimit: (file) => /-latin-wght-normal\.woff2$/.test(file) || undefined },
})
