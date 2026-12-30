import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { ProjectConfig } from '../src/config/types.js';
import { generateProject } from '../src/generator/index.js';
import { writeFileSafe } from '../src/utils/fs.js';

const tempDirs: string[] = [];

function createTargetDir(name: string): string {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'scaflow-gen-'));
  tempDirs.push(base);
  return path.join(base, name);
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('generateProject', () => {
  it('generates full-stack Next.js + Express + PostgreSQL + TypeScript + Tailwind', () => {
    const targetDir = createTargetDir('fullstack-next');
    const config: ProjectConfig = {
      projectName: 'fullstack-next',
      targetDir,
      frontend: 'nextjs',
      backend: 'express',
      database: 'postgresql',
      language: 'typescript',
      styling: 'tailwind',
      installDependencies: false,
    };

    const result = generateProject(config);
    expect(result.fileCount).toBeGreaterThan(10);

    // Root files
    expect(fs.existsSync(path.join(targetDir, '.gitignore'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, '.env.example'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'README.md'))).toBe(true);

    const rootPkg = JSON.parse(fs.readFileSync(path.join(targetDir, 'package.json'), 'utf8'));
    expect(rootPkg.workspaces).toEqual(['apps/web', 'apps/api']);
    expect(rootPkg.scripts.dev).toContain('concurrently');

    const envExample = fs.readFileSync(path.join(targetDir, '.env.example'), 'utf8');
    expect(envExample).toContain('DATABASE_URL=postgresql://');
    expect(envExample).toContain('NEXT_PUBLIC_API_URL=http://localhost:4000');

    // Backend files
    expect(fs.existsSync(path.join(targetDir, 'apps/api/src/index.ts'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'apps/api/src/db/pool.ts'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'apps/api/src/db/schema.sql'))).toBe(true);

    // Frontend files
    expect(fs.existsSync(path.join(targetDir, 'apps/web/src/app/page.tsx'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'apps/web/postcss.config.mjs'))).toBe(true);

    const pageContent = fs.readFileSync(path.join(targetDir, 'apps/web/src/app/page.tsx'), 'utf8');
    expect(pageContent).toContain('/api/hello');
  });

  it('generates full-stack React + Vite + Express + JavaScript + Default CSS without PostgreSQL', () => {
    const targetDir = createTargetDir('fullstack-vite');
    const config: ProjectConfig = {
      projectName: 'fullstack-vite',
      targetDir,
      frontend: 'react-vite',
      backend: 'express',
      database: 'none',
      language: 'javascript',
      styling: 'css',
      installDependencies: false,
    };

    generateProject(config);

    expect(fs.existsSync(path.join(targetDir, 'apps/web/vite.config.js'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'apps/web/src/App.jsx'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'apps/web/tsconfig.json'))).toBe(false);
    expect(fs.existsSync(path.join(targetDir, 'apps/api/src/index.js'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'apps/api/src/db/pool.js'))).toBe(false);

    const envExample = fs.readFileSync(path.join(targetDir, '.env.example'), 'utf8');
    expect(envExample).not.toContain('DATABASE_URL');
    expect(envExample).toContain('VITE_API_URL=http://localhost:4000');

    const appJsx = fs.readFileSync(path.join(targetDir, 'apps/web/src/App.jsx'), 'utf8');
    expect(appJsx).toContain('/api/hello');
  });

  it('generates frontend-only Next.js project at root without backend files', () => {
    const targetDir = createTargetDir('web-only');
    const config: ProjectConfig = {
      projectName: 'web-only',
      targetDir,
      frontend: 'nextjs',
      backend: 'none',
      database: 'none',
      language: 'typescript',
      styling: 'css',
      installDependencies: false,
    };

    generateProject(config);

    expect(fs.existsSync(path.join(targetDir, 'apps'))).toBe(false);
    expect(fs.existsSync(path.join(targetDir, 'src/app/page.tsx'))).toBe(true);
    const rootPkg = JSON.parse(fs.readFileSync(path.join(targetDir, 'package.json'), 'utf8'));
    expect(rootPkg.scripts.dev).toBe('next dev');
  });

  it('generates backend-only Express project at root without frontend files', () => {
    const targetDir = createTargetDir('api-only');
    const config: ProjectConfig = {
      projectName: 'api-only',
      targetDir,
      frontend: 'none',
      backend: 'express',
      database: 'postgresql',
      language: 'typescript',
      styling: 'css',
      installDependencies: false,
    };

    generateProject(config);

    expect(fs.existsSync(path.join(targetDir, 'apps'))).toBe(false);
    expect(fs.existsSync(path.join(targetDir, 'src/index.ts'))).toBe(true);
    expect(fs.existsSync(path.join(targetDir, 'src/db/pool.ts'))).toBe(true);
    const rootPkg = JSON.parse(fs.readFileSync(path.join(targetDir, 'package.json'), 'utf8'));
    expect(rootPkg.scripts.dev).toBe('tsx watch src/index.ts');
  });

  it('refuses to overwrite existing files or non-empty target directories', () => {
    const targetDir = createTargetDir('existing-app');
    fs.mkdirSync(targetDir, { recursive: true });
    const existingFile = path.join(targetDir, 'existing.txt');
    fs.writeFileSync(existingFile, 'keep me');

    expect(() => writeFileSafe(existingFile, 'overwrite')).toThrow('Refusing to overwrite');

    const config: ProjectConfig = {
      projectName: 'existing-app',
      targetDir,
      frontend: 'react-vite',
      backend: 'none',
      database: 'none',
      language: 'typescript',
      styling: 'css',
      installDependencies: false,
    };

    expect(() => generateProject(config)).toThrow('not empty');
  });
});
