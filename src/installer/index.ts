import { spawn } from 'node:child_process';

export interface InstallResult {
  success: boolean;
  error?: string;
}

/**
 * Return the platform-appropriate npm executable name.
 */
export function getNpmCommand(platform: NodeJS.Platform = process.platform): string {
  return platform === 'win32' ? 'npm.cmd' : 'npm';
}

/**
 * Run `npm install` inside the generated project directory.
 * Never throws; returns a structured result so the CLI can fall back gracefully.
 */
export function installProjectDependencies(targetDir: string): Promise<InstallResult> {
  return new Promise((resolve) => {
    const command = getNpmCommand();
    const child = spawn(command, ['install'], {
      cwd: targetDir,
      stdio: ['ignore', 'ignore', 'pipe'],
      shell: process.platform === 'win32',
    });

    let stderr = '';
    child.stderr?.on('data', (chunk: Buffer | string) => {
      stderr += chunk.toString();
    });

    child.on('error', (error) => {
      resolve({
        success: false,
        error: error.message,
      });
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ success: true });
      } else {
        resolve({
          success: false,
          error: stderr.trim() || `npm install exited with code ${code ?? 'unknown'}`,
        });
      }
    });
  });
}
