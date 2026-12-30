import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  resolveTargetDir,
  validateProjectName,
  validateStackSelection,
  validateTargetDirectory,
} from '../src/config/validation.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scaflow-val-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('validateProjectName', () => {
  it('accepts valid project names', () => {
    expect(validateProjectName('my-app')).toBeUndefined();
    expect(validateProjectName('scaflow_app.1')).toBeUndefined();
    expect(validateProjectName('a')).toBeUndefined();
  });

  it('rejects empty, path-like, uppercase, or invalid names', () => {
    expect(validateProjectName('')).toBeDefined();
    expect(validateProjectName('   ')).toBeDefined();
    expect(validateProjectName('MyApp')).toBeDefined();
    expect(validateProjectName('dir/app')).toBeDefined();
    expect(validateProjectName('../app')).toBeDefined();
    expect(validateProjectName('.hidden')).toBeDefined();
    expect(validateProjectName('-leading-dash')).toBeDefined();
  });
});

describe('validateStackSelection', () => {
  it('accepts valid frontend/backend combinations', () => {
    expect(
      validateStackSelection({ frontend: 'nextjs', backend: 'none', database: 'none' }),
    ).toBeUndefined();
    expect(
      validateStackSelection({ frontend: 'none', backend: 'express', database: 'postgresql' }),
    ).toBeUndefined();
    expect(
      validateStackSelection({ frontend: 'react-vite', backend: 'express', database: 'postgresql' }),
    ).toBeUndefined();
  });

  it('rejects selecting neither frontend nor backend', () => {
    expect(
      validateStackSelection({ frontend: 'none', backend: 'none', database: 'postgresql' }),
    ).toBe('Select at least a frontend or a backend framework.');
  });
});

describe('validateTargetDirectory', () => {
  it('allows non-existent or empty directories', () => {
    const root = makeTempDir();
    expect(validateTargetDirectory(resolveTargetDir('fresh-app', root))).toBeUndefined();

    const emptyDir = path.join(root, 'empty-dir');
    fs.mkdirSync(emptyDir);
    expect(validateTargetDirectory(emptyDir)).toBeUndefined();
  });

  it('rejects non-empty directories and regular files', () => {
    const root = makeTempDir();
    const nonEmpty = path.join(root, 'existing');
    fs.mkdirSync(nonEmpty);
    fs.writeFileSync(path.join(nonEmpty, 'README.md'), 'hello');
    expect(validateTargetDirectory(nonEmpty)).toContain('not empty');

    const fileTarget = path.join(root, 'file.txt');
    fs.writeFileSync(fileTarget, 'data');
    expect(validateTargetDirectory(fileTarget)).toContain('not a directory');
  });
});
