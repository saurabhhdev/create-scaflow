import type { ProjectConfig } from '../config/types.js';
import { validateStackSelection, validateTargetDirectory } from '../config/validation.js';
import { buildBackendFiles } from '../templates/backend.js';
import { buildFrontendFiles } from '../templates/frontend.js';
import { buildRootFiles } from '../templates/root.js';
import { type GeneratedFile, writeGeneratedFiles } from '../utils/fs.js';

export interface GenerationResult {
  targetDir: string;
  fileCount: number;
  writtenPaths: string[];
}

/**
 * Assemble all template files for a given project configuration.
 */
export function collectTemplateFiles(config: ProjectConfig): GeneratedFile[] {
  return [
    ...buildRootFiles(config),
    ...buildBackendFiles(config),
    ...buildFrontendFiles(config),
  ];
}

/**
 * Validate and generate the project files on disk without overwriting existing files.
 */
export function generateProject(config: ProjectConfig): GenerationResult {
  const stackError = validateStackSelection(config);
  if (stackError) {
    throw new Error(stackError);
  }

  const dirError = validateTargetDirectory(config.targetDir);
  if (dirError) {
    throw new Error(dirError);
  }

  const files = collectTemplateFiles(config);
  const writtenPaths = writeGeneratedFiles(config.targetDir, files);

  return {
    targetDir: config.targetDir,
    fileCount: writtenPaths.length,
    writtenPaths,
  };
}
