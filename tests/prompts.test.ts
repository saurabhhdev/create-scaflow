import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  text: vi.fn(),
  select: vi.fn(),
  confirm: vi.fn(),
  cancel: vi.fn(),
  isCancel: vi.fn<(value: unknown) => boolean>(() => false),
}));

vi.mock('@clack/prompts', () => ({
  text: mocks.text,
  select: mocks.select,
  confirm: mocks.confirm,
  cancel: mocks.cancel,
  isCancel: mocks.isCancel,
}));

import { collectProjectConfig } from '../src/prompts/index.js';

describe('collectProjectConfig', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isCancel.mockReturnValue(false);
  });

  it('collects full-stack configuration when project name is passed as argument', async () => {
    mocks.select
      .mockResolvedValueOnce('react-vite')
      .mockResolvedValueOnce('express')
      .mockResolvedValueOnce('postgresql')
      .mockResolvedValueOnce('typescript')
      .mockResolvedValueOnce('tailwind');
    mocks.confirm.mockResolvedValueOnce(true);

    const cwd = os.tmpdir();
    const config = await collectProjectConfig('scaflow-demo-nonexistent', cwd);

    expect(mocks.text).not.toHaveBeenCalled();
    expect(config).toEqual({
      projectName: 'scaflow-demo-nonexistent',
      targetDir: path.resolve(cwd, 'scaflow-demo-nonexistent'),
      frontend: 'react-vite',
      backend: 'express',
      database: 'postgresql',
      language: 'typescript',
      styling: 'tailwind',
      installDependencies: true,
    });
  });

  it('skips styling prompt when frontend is none', async () => {
    mocks.text.mockResolvedValueOnce('api-only-nonexistent');
    mocks.select
      .mockResolvedValueOnce('none')
      .mockResolvedValueOnce('express')
      .mockResolvedValueOnce('none')
      .mockResolvedValueOnce('javascript');
    mocks.confirm.mockResolvedValueOnce(false);

    const cwd = os.tmpdir();
    const config = await collectProjectConfig(undefined, cwd);

    expect(mocks.select).toHaveBeenCalledTimes(4);
    expect(config).toEqual({
      projectName: 'api-only-nonexistent',
      targetDir: path.resolve(cwd, 'api-only-nonexistent'),
      frontend: 'none',
      backend: 'express',
      database: 'none',
      language: 'javascript',
      styling: 'css',
      installDependencies: false,
    });
  });

  it('throws on invalid CLI project name', async () => {
    await expect(collectProjectConfig('Invalid Name')).rejects.toThrow();
  });

  it('returns null when user cancels a prompt', async () => {
    const cancelSymbol = Symbol('cancel');
    mocks.text.mockResolvedValueOnce(cancelSymbol);
    mocks.isCancel.mockImplementation((v: unknown) => v === cancelSymbol);

    const config = await collectProjectConfig(undefined, os.tmpdir());
    expect(config).toBeNull();
    expect(mocks.cancel).toHaveBeenCalledWith('Operation cancelled.');
  });
});
