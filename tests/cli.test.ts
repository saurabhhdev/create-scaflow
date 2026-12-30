import { describe, expect, it, vi } from 'vitest';
import { getHelpText, parseArgs, runCli } from '../src/cli.js';

describe('parseArgs', () => {
  it('parses an optional positional project name', () => {
    expect(parseArgs(['my-app'])).toEqual({
      help: false,
      version: false,
      projectName: 'my-app',
    });
  });

  it('parses --help and --version flags', () => {
    expect(parseArgs(['--help']).help).toBe(true);
    expect(parseArgs(['-h']).help).toBe(true);
    expect(parseArgs(['--version']).version).toBe(true);
    expect(parseArgs(['-v']).version).toBe(true);
  });

  it('throws on unknown flags or extra positional arguments', () => {
    expect(() => parseArgs(['--unknown'])).toThrow('Unknown option: --unknown');
    expect(() => parseArgs(['app-one', 'app-two'])).toThrow('Unexpected argument: app-two');
  });
});

describe('runCli', () => {
  it('prints help text when --help is passed', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await runCli(['--help']);
    expect(logSpy).toHaveBeenCalledWith(getHelpText());
    logSpy.mockRestore();
  });

  it('prints version when --version is passed', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await runCli(['--version']);
    expect(logSpy).toHaveBeenCalledWith('0.1.0');
    logSpy.mockRestore();
  });
});
