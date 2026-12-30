import type { ProjectConfig } from '../config/types.js';
import type { GeneratedFile } from '../utils/fs.js';

export type TemplateBuilder = (config: ProjectConfig) => GeneratedFile[];

export function isFullStack(config: ProjectConfig): boolean {
  return config.frontend !== 'none' && config.backend !== 'none';
}

export function getFrontendPrefix(config: ProjectConfig): string {
  return isFullStack(config) ? 'apps/web' : '.';
}

export function getBackendPrefix(config: ProjectConfig): string {
  return isFullStack(config) ? 'apps/api' : '.';
}

export function joinTemplatePath(prefix: string, filePath: string): string {
  if (prefix === '.' || prefix === '') {
    return filePath;
  }
  return `${prefix}/${filePath}`;
}
