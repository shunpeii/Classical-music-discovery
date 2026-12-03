import { contentPlugin } from './scripts/content/vite-plugin.mjs';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [contentPlugin()],
});
