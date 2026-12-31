import baseConfig from '@lib/scaffold/oxlint/config';
import { defineConfig } from 'oxlint';

export { defineConfig };

export default defineConfig({
  extends: [baseConfig],
  ignorePatterns: ['**/*.js'],
});
