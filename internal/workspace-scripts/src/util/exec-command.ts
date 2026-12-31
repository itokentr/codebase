import { spawnSync } from 'node:child_process';

export function execCommand(cmd: string, args: readonly string[]): string {
  const result = spawnSync(cmd, args, { encoding: 'utf8' });
  const { error, status, stderr, stdout } = result;

  if (error || status !== 0) {
    console.error(error ?? stderr);
    process.exit(1);
  }
  return stdout;
}
