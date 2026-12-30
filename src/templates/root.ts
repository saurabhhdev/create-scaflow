import type { ProjectConfig } from '../config/types.js';
import type { GeneratedFile } from '../utils/fs.js';
import { isFullStack } from './types.js';

function buildGitignore(): string {
  return [
    'node_modules/',
    'dist/',
    '.next/',
    'out/',
    '.env',
    '.env.local',
    '.env.*.local',
    '*.log',
    '.DS_Store',
    '',
  ].join('\n');
}

function buildEnvExample(config: ProjectConfig): string {
  const lines: string[] = [];

  if (config.backend === 'express') {
    const defaultOrigin =
      config.frontend === 'nextjs'
        ? 'http://localhost:3000'
        : config.frontend === 'react-vite'
          ? 'http://localhost:5173'
          : 'http://localhost:3000';
    lines.push('PORT=4000');
    lines.push(`CORS_ORIGIN=${defaultOrigin}`);
  }

  if (config.database === 'postgresql') {
    lines.push(
      `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/${config.projectName.replace(/[^a-zA-Z0-9_]/g, '_')}`,
    );
  }

  if (config.frontend === 'nextjs' && config.backend === 'express') {
    lines.push('NEXT_PUBLIC_API_URL=http://localhost:4000');
  }

  if (config.frontend === 'react-vite' && config.backend === 'express') {
    lines.push('VITE_API_URL=http://localhost:4000');
  }

  if (lines.length === 0) {
    lines.push('# Add environment variables here');
  }

  return `${lines.join('\n')}\n`;
}

function buildRootPackageJson(config: ProjectConfig): string {
  return `${JSON.stringify(
    {
      name: config.projectName,
      version: '0.1.0',
      private: true,
      workspaces: ['apps/web', 'apps/api'],
      scripts: {
        dev: 'concurrently -n api,web -c blue,green "npm run dev --workspace=apps/api" "npm run dev --workspace=apps/web"',
        build: 'npm run build --workspace=apps/api && npm run build --workspace=apps/web',
        start: 'concurrently -n api,web -c blue,green "npm run start --workspace=apps/api" "npm run start --workspace=apps/web"',
      },
      devDependencies: {
        concurrently: '^9.1.0',
      },
    },
    null,
    2,
  )}\n`;
}

function buildProjectReadme(config: ProjectConfig): string {
  const stackItems = [
    `- **Frontend**: ${config.frontend}`,
    `- **Backend**: ${config.backend}`,
    `- **Database**: ${config.database}`,
    `- **Language**: ${config.language}`,
  ];
  if (config.frontend !== 'none') {
    stackItems.push(`- **Styling**: ${config.styling}`);
  }

  return [
    `# ${config.projectName}`,
    '',
    'Generated with **ScaFlow** (`create-scaflow`).',
    '',
    '## Stack',
    '',
    ...stackItems,
    '',
    '## Getting Started',
    '',
    '1. Copy `.env.example` to `.env` and update values as needed:',
    '   ```bash',
    '   cp .env.example .env',
    '   ```',
    '2. Install dependencies (if not already installed):',
    '   ```bash',
    '   npm install',
    '   ```',
    '3. Start the development server:',
    '   ```bash',
    '   npm run dev',
    '   ```',
    '',
  ].join('\n');
}

/**
 * Generate root-level configuration, environment, and documentation files.
 */
export function buildRootFiles(config: ProjectConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [
    { path: '.gitignore', content: buildGitignore() },
    { path: '.env.example', content: buildEnvExample(config) },
    { path: 'README.md', content: buildProjectReadme(config) },
  ];

  if (isFullStack(config)) {
    files.push({
      path: 'package.json',
      content: buildRootPackageJson(config),
    });
  }

  return files;
}
