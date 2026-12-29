/// <reference lib="esnext" />
/// <reference types="node" />
import { spawnSync } from 'node:child_process';

// バージョンコミットに混ざる、または失われると困るファイルだけを調べる
const { error, status, stderr, stdout } = spawnSync(
  'git',
  [
    'status',
    '--porcelain',
    '--untracked-files=all',
    '--',
    'bun.lock',
    ':(glob)**/package.json',
    ':(glob).changeset/*.md',
  ],
  { encoding: 'utf8' },
);

if (error || status !== 0) {
  console.error('failed to run git status:', error ?? stderr);
  process.exit(1);
}
if (stdout) {
  console.error(
    `the following files should be committed before bumping version:\n${stdout}`,
  );
  process.exit(1);
}
