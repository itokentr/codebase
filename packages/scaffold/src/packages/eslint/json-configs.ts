import type { ConfigWithExtendsArray } from '@eslint/config-helpers';
import json from '@eslint/json';
import packageJson from 'eslint-plugin-package-json';

export const jsonConfigs: ConfigWithExtendsArray = [
  {
    extends: [
      {
        ignores: ['**/package.json'],
        language: 'json/json',
        plugins: { json },
        rules: {
          ...json.configs.recommended.rules,
          'json/sort-keys': 'error',
        },
      },
    ],
    files: ['**/*.json'],
  },
  {
    extends: [packageJson.configs.recommended],
    files: ['**/package.json'],
    rules: {
      'package-json/require-description': ['error', { ignorePrivate: true }],
      'package-json/valid-workspaces': 'off',
    },
  },
];
