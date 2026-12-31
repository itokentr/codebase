import oxlint from 'eslint-plugin-oxlint';
import { defineConfig } from 'eslint/config';
import { jsonConfigs } from './json-configs.ts';
import { modificationExtensions } from './modification-ext.ts';
import { recommendedExtensions } from './recommended-ext.ts';

const config = defineConfig([
  {
    extends: [
      ...recommendedExtensions,
      ...modificationExtensions,
    ],
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx,svelte,vue}'],
    ignores: ['**/*.d.ts'],
  },
  ...jsonConfigs,
]);

export const configWithOxlint = defineConfig([
  config,
  oxlint.configs['flat/all'],
]);

export default config;
