import fs from 'node:fs';
import path from 'node:path';

export interface GeneratedFile {
  path: string;
  content: string;
}

/**
 * Ensure a directory exists, creating parent directories as needed.
 */
export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

/**
 * Write a file safely without ever overwriting an existing file.
 */
export function writeFileSafe(filePath: string, content: string): void {
  if (fs.existsSync(filePath)) {
    throw new Error(`Refusing to overwrite existing file: ${filePath}`);
  }

  ensureDir(path.dirname(filePath));
  const normalizedContent = content.replace(/\r\n/g, '\n');
  fs.writeFileSync(filePath, normalizedContent, 'utf8');
}

/**
 * Write a list of generated files into targetDir safely.
 */
export function writeGeneratedFiles(targetDir: string, files: GeneratedFile[]): string[] {
  const resolvedRoot = path.resolve(targetDir);
  ensureDir(resolvedRoot);

  const writtenPaths: string[] = [];

  for (const file of files) {
    const resolvedFile = path.resolve(resolvedRoot, file.path);
    const relative = path.relative(resolvedRoot, resolvedFile);

    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new Error(`Invalid generated file path outside target directory: ${file.path}`);
    }

    writeFileSafe(resolvedFile, file.content);
    writtenPaths.push(resolvedFile);
  }

  return writtenPaths;
}
