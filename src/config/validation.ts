import fs from 'node:fs';
import path from 'node:path';
import type { BackendOption, DatabaseOption, FrontendOption } from './types.js';

const PROJECT_NAME_REGEX = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/;

/**
 * Validate a project name for filesystem safety and npm package compatibility.
 * Returns an error message when invalid, or undefined when valid.
 */
export function validateProjectName(name: string): string | undefined {
  const trimmed = name.trim();

  if (!trimmed) {
    return 'Project name cannot be empty.';
  }

  if (trimmed.length > 214) {
    return 'Project name must be 214 characters or fewer.';
  }

  if (trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    return 'Project name must be a folder name, not a path.';
  }

  if (!PROJECT_NAME_REGEX.test(trimmed)) {
    return 'Use lowercase letters, numbers, hyphens, underscores, or dots (must start and end with a letter or number).';
  }

  return undefined;
}

/**
 * Validate that the selected stack includes at least a frontend or a backend.
 */
export function validateStackSelection(selection: {
  frontend: FrontendOption;
  backend: BackendOption;
  database: DatabaseOption;
}): string | undefined {
  if (selection.frontend === 'none' && selection.backend === 'none') {
    return 'Select at least a frontend or a backend framework.';
  }

  return undefined;
}

/**
 * Resolve the target project directory and ensure it does not already contain files.
 */
export function resolveTargetDir(projectName: string, cwd: string = process.cwd()): string {
  return path.resolve(cwd, projectName.trim());
}

/**
 * Validate that the target directory does not already exist with files.
 * Never overwrite existing files.
 */
export function validateTargetDirectory(targetDir: string): string | undefined {
  if (!fs.existsSync(targetDir)) {
    return undefined;
  }

  const stat = fs.statSync(targetDir);
  if (!stat.isDirectory()) {
    return `Target path already exists and is not a directory: ${targetDir}`;
  }

  const entries = fs.readdirSync(targetDir);
  if (entries.length > 0) {
    return `Target directory is not empty: ${targetDir}`;
  }

  return undefined;
}
