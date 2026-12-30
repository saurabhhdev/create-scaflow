import { EventEmitter } from 'node:events';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const spawnMock = vi.hoisted(() => vi.fn());

vi.mock('node:child_process', () => ({
  spawn: spawnMock,
}));

import { getNpmCommand, installProjectDependencies } from '../src/installer/index.js';

function createMockChild() {
  const child = new EventEmitter() as EventEmitter & { stderr: EventEmitter };
  child.stderr = new EventEmitter();
  return child;
}

describe('getNpmCommand', () => {
  it('returns npm.cmd on win32 and npm on posix platforms', () => {
    expect(getNpmCommand('win32')).toBe('npm.cmd');
    expect(getNpmCommand('linux')).toBe('npm');
    expect(getNpmCommand('darwin')).toBe('npm');
  });
});

describe('installProjectDependencies', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('resolves with success when npm install exits with code 0', async () => {
    const child = createMockChild();
    spawnMock.mockReturnValue(child);

    const promise = installProjectDependencies('/tmp/my-app');
    child.emit('close', 0);

    await expect(promise).resolves.toEqual({ success: true });
    expect(spawnMock).toHaveBeenCalledWith(
      getNpmCommand(),
      ['install'],
      expect.objectContaining({ cwd: '/tmp/my-app' }),
    );
  });

  it('resolves with failure and stderr message when npm install exits non-zero', async () => {
    const child = createMockChild();
    spawnMock.mockReturnValue(child);

    const promise = installProjectDependencies('/tmp/my-app');
    child.stderr.emit('data', 'network timeout');
    child.emit('close', 1);

    await expect(promise).resolves.toEqual({
      success: false,
      error: 'network timeout',
    });
  });

  it('resolves with failure when spawn emits an error', async () => {
    const child = createMockChild();
    spawnMock.mockReturnValue(child);

    const promise = installProjectDependencies('/tmp/my-app');
    child.emit('error', new Error('spawn npm ENOENT'));

    await expect(promise).resolves.toEqual({
      success: false,
      error: 'spawn npm ENOENT',
    });
  });
});
