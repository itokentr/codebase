// oxlint-disable typescript/ban-ts-comment
import type { ExtendsElement } from '@eslint/config-helpers';
import js from '@eslint/js';
import { importX } from 'eslint-plugin-import-x';
import perfectionist from 'eslint-plugin-perfectionist';
import globals from 'globals';
import ts from 'typescript-eslint';

// @ts-ignore
// oxlint-disable-next-line perfectionist/sort-imports
import tsSortKeys from 'eslint-plugin-typescript-sort-keys';

export const recommendedExtensions: readonly ExtendsElement[] = [
  js.configs.recommended,
  importX.flatConfigs.recommended,
  perfectionist.configs['recommended-alphabetical'],
  ts.configs.strictTypeChecked,
  importX.flatConfigs.typescript,
  // @ts-ignore
  // oxlint-disable-next-line typescript/no-unsafe-assignment
  { plugins: { 'typescript-sort-keys': tsSortKeys } },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        extraFileExtensions: ['.svelte', '.vue'],
        projectService: true,
      },
      sourceType: 'module',
    },
  },
];
