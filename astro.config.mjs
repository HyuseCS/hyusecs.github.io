// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()]
  },
  build: {
    assets: 'assets', // Renames '_astro' folder to 'assets' to avoid GitHub Pages ignore issues
  },
  site: 'https://hyusecs.github.io',
  base: '/',
});