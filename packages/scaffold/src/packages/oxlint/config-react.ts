import eslintReact from '@eslint-react/eslint-plugin';
import type { DummyRuleMap, OxlintConfig } from 'oxlint';
import { defineConfig } from 'oxlint';
import { restrictedImports as baseRestrictedImports } from '../eslint/modification-ext.ts';
import baseConfig from './config.ts';

const restrictedImports: typeof baseRestrictedImports = [
  ...baseRestrictedImports,
  {
    importNames: ['memo', 'useCallback', 'useMemo'],
    message: 'Instead use React Compiler for memoization',
    name: 'react',
  },
];

/** @see https://eslint-react.xyz/docs/migrating-from-eslint-plugin-react-hooks */
const hookRules: DummyRuleMap = {
  '@eslint-react/error-boundaries': 'error',
  '@eslint-react/exhaustive-deps': 'error',
  '@eslint-react/globals': 'error',
  '@eslint-react/immutability': 'error',
  '@eslint-react/purity': 'error',
  '@eslint-react/refs': 'error',
  '@eslint-react/rules-of-hooks': 'error',
  '@eslint-react/set-state-in-effect': 'error',
  '@eslint-react/set-state-in-render': 'error',
  '@eslint-react/static-components': 'error',
  '@eslint-react/unsupported-syntax': 'error',
  '@eslint-react/use-memo': 'error',
};

const config: OxlintConfig = defineConfig({
  extends: [baseConfig],
  overrides: [
    {
      files: ['**/*.{jsx,tsx}'],
      jsPlugins: [
        { name: '@eslint-react', specifier: '@eslint-react/eslint-plugin' },
      ],
      rules: {
        ...eslintReact.configs['recommended-typescript'].rules,
        ...hookRules,
        'no-restricted-imports': ['error', {
          paths: Array.from(restrictedImports),
        }],
      },
    },
  ],
});

export default config;
