/// <reference lib="esnext" />
/// <reference types="node" />
import { spawnSync } from 'node:child_process';
import { glob, stat } from 'node:fs/promises';
import path from 'node:path';

function exitWithError(message: string): never {
  console.error(message);
  process.exit(1);
}

function exitWithPackageJsonError(): never {
  exitWithError('any package.json should be committed before bumping version');
}

const { stdout } = spawnSync('git', ['status', '-s']);

for (const line of stdout.toString('utf8').split(/\r?\n/)) {
  const [_, mode, file] = /^(\s*[AM]|\?\?)\s+(.+)/.exec(line) ?? [];

  if (!mode || !file) {
    continue;
  }
  let fileToTest: string | undefined;
  if (mode !== '??') {
    fileToTest = file;
  } else {
    const stats = await stat(file, { throwIfNoEntry: false });

    if (!stats) {
      continue;
    }
    if (!stats.isDirectory()) {
      fileToTest = file;
    } else {
      for await (
        const _ of glob('**/package.json', {
          cwd: file,
          exclude: ['**/node_modules'],
        })
      ) {
        exitWithPackageJsonError();
      }
      continue;
    }
  }
  if (!fileToTest) {
    continue;
  }
  if (
    fileToTest === 'bun.lock'
    || (fileToTest !== 'package.json'
      && path.basename(fileToTest) === 'package.json')
  ) {
    exitWithPackageJsonError();
  }
}
