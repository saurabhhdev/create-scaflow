import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const spinnerMock = vi.hoisted(() => ({
  start: vi.fn(),
  stop: vi.fn(),
  message: vi.fn(),
}));

vi.mock('@clack/prompts', () => ({
  spinner: vi.fn(() => spinnerMock),
}));

import { renderBanner, withLoader } from '../src/ui/index.js';

describe('renderBanner', () => {
  const originalNoColor = process.env.NO_COLOR;

  afterEach(() => {
    if (originalNoColor === undefined) {
      delete process.env.NO_COLOR;
    } else {
      process.env.NO_COLOR = originalNoColor;
    }
  });

  it('renders the ScaFlow ASCII banner and tagline', () => {
    process.env.NO_COLOR = '1';
    const banner = renderBanner();
    expect(banner).toContain('____');
    expect(banner).toContain('Full-stack web app scaffolding, fast and minimal.');
    expect(banner).not.toContain('\x1b[');
  });
});

describe('withLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts and stops the spinner around the task', async () => {
    const result = await withLoader(
      'Working...',
      (val) => `Done ${val}`,
      () => 42,
      0,
    );

    expect(result).toBe(42);
    expect(spinnerMock.start).toHaveBeenCalledWith('Working...');
    expect(spinnerMock.stop).toHaveBeenCalledWith(expect.stringContaining('Done 42'));
  });

  it('stops spinner with Failed and rethrows on error', async () => {
    await expect(
      withLoader(
        'Working...',
        'Done',
        () => {
          throw new Error('boom');
        },
        0,
      ),
    ).rejects.toThrow('boom');

    expect(spinnerMock.stop).toHaveBeenCalledWith('Failed');
  });
});
