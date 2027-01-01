/// <reference lib="esnext" />
/// <reference types="node" />
import eslintReact from '@eslint-react/eslint-plugin';
import eslintPerfect from 'eslint-plugin-perfectionist';
import { builtinModules } from 'node:module';
import type { DummyRuleMap } from 'oxlint';
import { defineConfig } from 'oxlint';

type RestrictedPaths = Exclude<
  NonNullable<
    Extract<NonNullable<DummyRuleMap['no-restricted-imports']>, unknown[]>[1]
  >,
  { paths?: unknown[] }
>;

const restrictedImports: RestrictedPaths[] = builtinModules
  .filter(
    (name) =>
      !name.startsWith('node:') && name !== 'bun' && !name.startsWith('bun:'),
  );

export default defineConfig({
  categories: {
    correctness: 'error',
    pedantic: 'error',
    perf: 'error',
  },
  env: {
    builtin: true,
    'shared-node-browser': true,
    worker: true,
  },
  ignorePatterns: ['bun.lock'],
  jsPlugins: ['eslint-plugin-perfectionist'],
  options: {
    typeAware: true,
  },
  overrides: [
    {
      env: { browser: true },
      files: [
        'apps/study-react-next/**/*',
        'packages/react/**/*',
      ],
      jsPlugins: ['@eslint-react/eslint-plugin'],
      rules: {
        ...eslintReact.configs['recommended-typescript'].rules,
        /**
         * react hooks rules for react compiler
         * @see https://eslint-react.xyz/docs/migrating-from-eslint-plugin-react-hooks
         */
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
        'no-restricted-imports': ['error', {
          paths: [
            ...restrictedImports,
            {
              importNames: ['memo', 'useCallback', 'useMemo'],
              message: 'Instead use React Compiler for memoization',
              name: 'react',
            },
          ],
        }],
      },
    },
    {
      excludeFiles: ['**/package.json'],
      files: ['**/*.json'],
      jsPlugins: [{ 'name': 'json', 'specifier': '@eslint/json' }],
      rules: {
        'json/no-duplicate-keys': 'error',
        'json/no-empty-keys': 'error',
        'json/no-unnormalized-keys': 'error',
        'json/no-unsafe-values': 'error',
        'json/sort-keys': 'error',
      },
    },
    {
      files: ['**/package.json'],
      jsPlugins: ['eslint-plugin-package-json'],
      rules: {
        'package-json/no-empty-fields': 'error',
        'package-json/no-redundant-files': 'error',
        'package-json/no-redundant-publishConfig': 'error',
        'package-json/repository-shorthand': 'error',
        'package-json/require-attribution': 'error',
        'package-json/require-description': [
          'error',
          {
            'ignorePrivate': true,
          },
        ],
        'package-json/require-exports': 'error',
        'package-json/require-files': 'error',
        'package-json/require-license': 'error',
        'package-json/require-name': 'error',
        'package-json/require-repository': 'error',
        'package-json/require-sideEffects': 'error',
        'package-json/require-type': 'error',
        'package-json/require-version': 'error',
        'package-json/sort-collections': 'error',
        'package-json/specify-peers-locally': 'error',
        'package-json/unique-dependencies': 'error',
        'package-json/valid-author': 'error',
        'package-json/valid-bin': 'error',
        'package-json/valid-browser': 'error',
        'package-json/valid-bugs': 'error',
        'package-json/valid-bundleDependencies': 'error',
        'package-json/valid-config': 'error',
        'package-json/valid-contributors': 'error',
        'package-json/valid-cpu': 'error',
        'package-json/valid-dependencies': 'error',
        'package-json/valid-description': 'error',
        'package-json/valid-devDependencies': 'error',
        'package-json/valid-devEngines': 'error',
        'package-json/valid-directories': 'error',
        'package-json/valid-engines': 'error',
        'package-json/valid-exports': 'error',
        'package-json/valid-files': 'error',
        'package-json/valid-funding': 'error',
        'package-json/valid-gypfile': 'error',
        'package-json/valid-homepage': 'error',
        'package-json/valid-keywords': 'error',
        'package-json/valid-libc': 'error',
        'package-json/valid-license': 'error',
        'package-json/valid-main': 'error',
        'package-json/valid-man': 'error',
        'package-json/valid-module': 'error',
        'package-json/valid-name': 'error',
        'package-json/valid-optionalDependencies': 'error',
        'package-json/valid-os': 'error',
        'package-json/valid-packageManager': 'error',
        'package-json/valid-peerDependencies': 'error',
        'package-json/valid-peerDependenciesMeta': 'error',
        'package-json/valid-peerDependenciesMeta-relationship': 'error',
        'package-json/valid-private': 'error',
        'package-json/valid-publishConfig': 'error',
        'package-json/valid-repository': 'error',
        'package-json/valid-repository-directory': 'error',
        'package-json/valid-scripts': 'error',
        'package-json/valid-sideEffects': 'error',
        'package-json/valid-type': 'error',
        'package-json/valid-version': 'error',
        'package-json/valid-workspaces': 'off',
      },
    },
  ],
  plugins: ['eslint', 'import', 'oxc', 'typescript'],
  rules: {
    ...eslintPerfect.configs['recommended-alphabetical'].rules,
    curly: 'error',
    eqeqeq: ['error', 'smart'],
    'import/extensions': [
      'error',
      'always',
      { checkTypeImports: true, ignorePackages: true },
    ],
    'no-inline-comments': 'off',
    'no-redeclare': 'off',
    'no-restricted-imports': ['error', { paths: restrictedImports }],
    'no-warning-comments': 'off',
    'perfectionist/sort-imports': [
      'error',
      {
        groups: [
          ['type-external', 'value-external'],
          ['type-internal', 'value-internal'],
          ['type-parent', 'value-parent'],
          ['type-sibling', 'value-sibling'],
          ['type-index', 'value-index'],
          'ts-equals-import',
          'unknown',
        ],
        newlinesBetween: 0,
      },
    ],
    'typescript/explicit-function-return-type': [
      'error',
      { allowExpressions: true },
    ],
    'typescript/no-confusing-void-expression': [
      'error',
      { ignoreArrowShorthand: true },
    ],
    'typescript/no-empty-object-type': [
      'error',
      { allowInterfaces: 'with-single-extends' },
    ],
    'typescript/no-explicit-any': 'off',
    'typescript/no-namespace': ['error', { allowDeclarations: true }],
    'typescript/prefer-readonly-parameter-types': 'off',
    'typescript/restrict-template-expressions': 'off',
  },
});
