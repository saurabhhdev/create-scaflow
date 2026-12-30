import type { ProjectConfig } from '../config/types.js';
import type { GeneratedFile } from '../utils/fs.js';
import { getBackendPrefix, isFullStack, joinTemplatePath } from './types.js';

function buildBackendPackageJson(config: ProjectConfig): string {
  const isTs = config.language === 'typescript';
  const hasPg = config.database === 'postgresql';
  const name = isFullStack(config) ? `${config.projectName}-api` : config.projectName;

  const dependencies: Record<string, string> = {
    cors: '^2.8.5',
    dotenv: '^16.4.7',
    express: '^4.21.2',
  };

  if (hasPg) {
    dependencies.pg = '^8.13.1';
  }

  const devDependencies: Record<string, string> = {};
  if (isTs) {
    devDependencies['@types/cors'] = '^2.8.17';
    devDependencies['@types/express'] = '^5.0.0';
    devDependencies['@types/node'] = '^22.10.0';
    if (hasPg) {
      devDependencies['@types/pg'] = '^8.11.10';
    }
    devDependencies.tsx = '^4.19.2';
    devDependencies.typescript = '^5.7.2';
  }

  const scripts = isTs
    ? {
        dev: 'tsx watch src/index.ts',
        build: 'tsc',
        start: 'node dist/index.js',
      }
    : {
        dev: 'node --watch src/index.js',
        build: 'echo "No build step required for JavaScript"',
        start: 'node src/index.js',
      };

  return `${JSON.stringify(
    {
      name,
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts,
      dependencies,
      ...(Object.keys(devDependencies).length > 0 ? { devDependencies } : {}),
    },
    null,
    2,
  )}\n`;
}

function buildBackendTsConfig(): string {
  return `${JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        outDir: 'dist',
        rootDir: 'src',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
      },
      include: ['src'],
    },
    null,
    2,
  )}\n`;
}

function buildPgPool(isTs: boolean): string {
  const typeImport = isTs ? "import type { PoolConfig } from 'pg';\n" : '';
  const configType = isTs ? ': PoolConfig' : '';
  return [
    "import { Pool } from 'pg';",
    typeImport,
    `const poolConfig${configType} = {`,
    "  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres',",
    '};',
    '',
    'export const pool = new Pool(poolConfig);',
    '',
    'export async function checkDatabaseConnection()' + (isTs ? ': Promise<boolean>' : '') + ' {',
    '  try {',
    "    await pool.query('SELECT 1');",
    '    return true;',
    '  } catch {',
    '    return false;',
    '  }',
    '}',
    '',
  ].join('\n');
}

function buildSchemaSql(): string {
  return [
    '-- Sample PostgreSQL schema',
    'CREATE TABLE IF NOT EXISTS items (',
    '  id SERIAL PRIMARY KEY,',
    '  name TEXT NOT NULL,',
    '  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()',
    ');',
    '',
  ].join('\n');
}

function buildBackendEntry(config: ProjectConfig): string {
  const isTs = config.language === 'typescript';
  const hasPg = config.database === 'postgresql';
  const envPathHint = isFullStack(config) ? "../../.env" : ".env";

  const imports = [
    "import path from 'node:path';",
    "import { fileURLToPath } from 'node:url';",
    "import cors from 'cors';",
    "import dotenv from 'dotenv';",
    isTs
      ? "import express, { type Request, type Response } from 'express';"
      : "import express from 'express';",
  ];

  if (hasPg) {
    imports.push("import { checkDatabaseConnection } from './db/pool.js';");
  }

  const reqType = isTs ? ': Request' : '';
  const resType = isTs ? ': Response' : '';

  const healthBody = hasPg
    ? [
        '  const dbConnected = await checkDatabaseConnection();',
        '  res.json({',
        "    status: 'ok',",
        "    database: dbConnected ? 'connected' : 'disconnected',",
        '    timestamp: new Date().toISOString(),',
        '  });',
      ]
    : [
        '  res.json({',
        "    status: 'ok',",
        '    timestamp: new Date().toISOString(),',
        '  });',
      ];

  return [
    ...imports,
    '',
    'const __dirname = path.dirname(fileURLToPath(import.meta.url));',
    `dotenv.config({ path: path.resolve(__dirname, '${isFullStack(config) ? '../../../.env' : '../.env'}') });`,
    `// Fallback to default .env lookup if started from project root`,
    `dotenv.config({ path: '${envPathHint}' });`,
    '',
    'const app = express();',
    'const port = Number(process.env.PORT) || 4000;',
    "const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';",
    '',
    'app.use(cors({ origin: corsOrigin }));',
    'app.use(express.json());',
    '',
    `app.get('/api/health', async (_req${reqType}, res${resType}) => {`,
    ...healthBody,
    '});',
    '',
    `app.get('/api/hello', (_req${reqType}, res${resType}) => {`,
    '  res.json({',
    `    message: 'Hello from ${config.projectName} Express API!',`,
    `    database: '${config.database}',`,
    '  });',
    '});',
    '',
    'app.listen(port, () => {',
    '  console.log(`API server listening on http://localhost:${port}`);',
    '});',
    '',
  ].join('\n');
}

/**
 * Generate Express.js backend files when backend === 'express'.
 */
export function buildBackendFiles(config: ProjectConfig): GeneratedFile[] {
  if (config.backend !== 'express') {
    return [];
  }

  const prefix = getBackendPrefix(config);
  const isTs = config.language === 'typescript';
  const ext = isTs ? 'ts' : 'js';

  const files: GeneratedFile[] = [
    {
      path: joinTemplatePath(prefix, 'package.json'),
      content: buildBackendPackageJson(config),
    },
    {
      path: joinTemplatePath(prefix, `src/index.${ext}`),
      content: buildBackendEntry(config),
    },
  ];

  if (isTs) {
    files.push({
      path: joinTemplatePath(prefix, 'tsconfig.json'),
      content: buildBackendTsConfig(),
    });
  }

  if (config.database === 'postgresql') {
    files.push(
      {
        path: joinTemplatePath(prefix, `src/db/pool.${ext}`),
        content: buildPgPool(isTs),
      },
      {
        path: joinTemplatePath(prefix, 'src/db/schema.sql'),
        content: buildSchemaSql(),
      },
    );
  }

  return files;
}
