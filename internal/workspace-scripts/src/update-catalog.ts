#!/usr/bin/env node
import { execCommand } from './util/exec-command.ts';

const rootName = JSON.parse(
  execCommand('bun', ['pm', 'pkg', 'get', 'name']),
) as string;

const rootDeps = new Set<string>();
const workspaceDeps = new Set<string>();
const workspaces = new Set<string>();

for (const line of execCommand('bun', ['outdated', '-r']).split(/[\r\n]+/)) {
  if (line.startsWith('|-') || line.length === 0) {
    continue;
  }
  const [scopedName, , , , workspace] = line
    .split('|')
    .map((v) => v.trim())
    .filter((v) => !!v);

  if (scopedName == null || workspace == null) {
    continue;
  }
  const pkgName = scopedName.replace(/ \((.+)\)$/, '');
  const [, dependents] = /^catalog \((.+)\)/.exec(workspace) ?? [];

  if (dependents == null) {
    continue;
  }
  for (const depName of dependents.split(', ')) {
    if (depName === rootName) {
      rootDeps.add(pkgName);
    } else {
      workspaceDeps.add(pkgName);
      workspaces.add(depName);
    }
  }
}
execCommand('bun', ['update', ...Array.from(rootDeps)]);
execCommand('bun', [
  'update',
  ...Array.from(workspaces).map((v) => `-F=${v}`),
  ...Array.from(workspaceDeps),
]);
