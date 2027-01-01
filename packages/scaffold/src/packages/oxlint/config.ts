import oxlintMigrate from '@oxlint/migrate';
import eslintConfig from '../eslint/config.ts';
import { sortImportsRule } from '../eslint/modification-ext.ts';

const oxlintConfig = await oxlintMigrate(
  eslintConfig,
  undefined,
  { jsPlugins: false, typeAware: true },
);

for (const entry of oxlintConfig.overrides ?? []) {
  if (!entry.jsPlugins) {
    continue;
  }
  for (let i = 0; i < entry.jsPlugins.length; i++) {
    switch (entry.jsPlugins[i]) {
      case '@eslint/eslint-plugin-json': {
        // @exlint/migrate chages the plugin name
        entry.jsPlugins[i] = { name: 'json', specifier: '@eslint/json' };
        break;
      }
      case 'eslint-plugin-perfectionist': {
        if (entry.rules) {
          // @exlint/migrate removes this rule
          entry.rules['perfectionist/sort-imports'] = sortImportsRule;
        }
        break;
      }
    }
  }
}

export default oxlintConfig;
