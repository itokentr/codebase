import baseConfig from '@lib/scaffold/oxlint/config-react';
import { defineConfig } from 'oxlint';

export { defineConfig };

export default defineConfig({
  extends: [baseConfig],
  ignorePatterns: ['**/*.js', '**/*.jsx'],
});
