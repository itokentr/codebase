import { defineConfig } from '@lib/svelte/custom-elements/config';

export default defineConfig({
  build: {
    lib: {
      fileName: () => `static/custom-elements.js`,
    },
    outDir: '../app',
  },
  root: import.meta.dirname,
});
