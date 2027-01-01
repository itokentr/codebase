// @ts-check
/// <reference lib="esnext" />
/// <reference types="node" />
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { format as sprintf } from 'node:util';

const ARG_MAX = Number(
  spawnSync('getconf ARG_MAX', { encoding: 'utf8', shell: true }).stdout
    || '131071',
);
assert.ok(ARG_MAX > 0, 'unable to find ARG_MAX');

/**
 * @param {string} commandFormat
 * @param {readonly string[]} files
 * @returns {string[]}
 */
function toCommandStrings(commandFormat, files) {
  if (files.length === 0) {
    return [];
  }
  /** @type {string[]} */
  const commands = [];
  let currentCommand = commandFormat.replace(/ %s$/u, '');
  let hasAddedFile = false;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const cmd = sprintf(`${currentCommand} %s`, file);

    if (cmd.length > ARG_MAX) {
      if (!hasAddedFile) {
        throw Error(
          `ARG_MAX "${ARG_MAX}" seems very short, otherwise very long file name "${file}"`,
        );
      }
      commands.push(currentCommand);
      currentCommand = commandFormat;
      hasAddedFile = false;
      i -= 1;
    } else {
      currentCommand = cmd;
      hasAddedFile = true;
    }
  }
  if (hasAddedFile) {
    commands.push(currentCommand);
  }
  return commands;
}

/**
 * @param {readonly string[]} files
 * @param {string[]} commands
 */
function useFormatter(files, commands) {
  commands.push(
    ...toCommandStrings('bunx dprint check --list-different %s', files),
  );
}

/**
 * @param {readonly string[]} files
 * @param {string[]} commands
 */
function useLinter(files, commands) {
  commands.push(
    ...toCommandStrings('bunx oxlint --fix', files),
  );
}

/** @type {import('lint-staged').Configuration} */
const task = (files) => {
  /** @type {string[]} */
  const commands = [];
  useFormatter(files, commands);
  useLinter(files, commands);
  return commands;
};

export default task;
