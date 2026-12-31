import type { ExtendsElement, RuleConfig } from '@eslint/config-helpers';
import { builtinModules } from 'node:module';
import type { DummyRuleMap } from 'oxlint';

type RestrictedPaths = Exclude<
  NonNullable<
    Extract<NonNullable<DummyRuleMap['no-restricted-imports']>, unknown[]>[1]
  >,
  { paths?: unknown[] }
>;

export const restrictedImports: readonly RestrictedPaths[] = builtinModules
  .filter(
    (name) =>
      !name.startsWith('node:') && name !== 'bun' && !name.startsWith('bun:'),
  );

export const sortImportsRule: RuleConfig = [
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
];

export const modificationExtensions: readonly ExtendsElement[] = [
  {
    rules: {
      '@typescript-eslint/no-invalid-void-type': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      'import-x/no-duplicates': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/no-unresolved': 'off',
      'no-restricted-imports': ['error', { paths: restrictedImports }],
      'perfectionist/sort-imports': sortImportsRule,
    },
  },
];
