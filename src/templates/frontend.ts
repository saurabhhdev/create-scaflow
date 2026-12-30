import type { ProjectConfig } from '../config/types.js';
import type { GeneratedFile } from '../utils/fs.js';
import { getFrontendPrefix, isFullStack, joinTemplatePath } from './types.js';

function buildCss(useTailwind: boolean): string {
  if (useTailwind) {
    return ['@import "tailwindcss";', ''].join('\n');
  }

  return [
    ':root {',
    '  font-family: system-ui, -apple-system, sans-serif;',
    '  color: #111827;',
    '  background-color: #f9fafb;',
    '}',
    '',
    'body {',
    '  margin: 0;',
    '  min-height: 100vh;',
    '  display: grid;',
    '  place-items: center;',
    '}',
    '',
    '.card {',
    '  max-width: 36rem;',
    '  padding: 2rem;',
    '  border-radius: 0.75rem;',
    '  background: #ffffff;',
    '  border: 1px solid #e5e7eb;',
    '  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);',
    '}',
    '',
  ].join('\n');
}

function buildNextJsFiles(config: ProjectConfig, prefix: string): GeneratedFile[] {
  const isTs = config.language === 'typescript';
  const useTailwind = config.styling === 'tailwind';
  const hasBackend = config.backend === 'express';
  const hasStandalonePg = !hasBackend && config.database === 'postgresql';
  const ext = isTs ? 'tsx' : 'jsx';
  const codeExt = isTs ? 'ts' : 'js';
  const name = isFullStack(config) ? `${config.projectName}-web` : config.projectName;

  const dependencies: Record<string, string> = {
    next: '^15.1.0',
    react: '^19.0.0',
    'react-dom': '^19.0.0',
  };
  if (hasStandalonePg) {
    dependencies.pg = '^8.13.1';
  }

  const devDependencies: Record<string, string> = {};
  if (isTs) {
    devDependencies['@types/node'] = '^22.10.0';
    devDependencies['@types/react'] = '^19.0.0';
    devDependencies['@types/react-dom'] = '^19.0.0';
    devDependencies.typescript = '^5.7.2';
    if (hasStandalonePg) {
      devDependencies['@types/pg'] = '^8.11.10';
    }
  }
  if (useTailwind) {
    devDependencies['@tailwindcss/postcss'] = '^4.0.0';
    devDependencies.tailwindcss = '^4.0.0';
  }

  const files: GeneratedFile[] = [
    {
      path: joinTemplatePath(prefix, 'package.json'),
      content: `${JSON.stringify(
        {
          name,
          version: '0.1.0',
          private: true,
          scripts: {
            dev: 'next dev',
            build: 'next build',
            start: 'next start',
          },
          dependencies,
          ...(Object.keys(devDependencies).length > 0 ? { devDependencies } : {}),
        },
        null,
        2,
      )}\n`,
    },
    {
      path: joinTemplatePath(prefix, 'next.config.mjs'),
      content: '/** @type {import("next").NextConfig} */\nconst nextConfig = {};\n\nexport default nextConfig;\n',
    },
    {
      path: joinTemplatePath(prefix, 'src/app/globals.css'),
      content: buildCss(useTailwind),
    },
    {
      path: joinTemplatePath(prefix, `src/app/layout.${ext}`),
      content: [
        "import './globals.css';",
        isTs ? "import type { Metadata } from 'next';\nimport type { ReactNode } from 'react';" : '',
        '',
        `export const metadata${isTs ? ': Metadata' : ''} = {`,
        `  title: '${config.projectName}',`,
        "  description: 'Generated with ScaFlow',",
        '};',
        '',
        `export default function RootLayout({ children }${isTs ? ': { children: ReactNode }' : ''}) {`,
        '  return (',
        '    <html lang="en">',
        useTailwind
          ? '      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex items-center justify-center p-6">{children}</body>'
          : '      <body>{children}</body>',
        '    </html>',
        '  );',
        '}',
        '',
      ]
        .filter(Boolean)
        .join('\n'),
    },
    {
      path: joinTemplatePath(prefix, `src/app/page.${ext}`),
      content: buildNextPageContent(config, hasBackend, useTailwind),
    },
  ];

  if (isTs) {
    files.push({
      path: joinTemplatePath(prefix, 'tsconfig.json'),
      content: `${JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2017',
            lib: ['dom', 'dom.iterable', 'esnext'],
            allowJs: true,
            skipLibCheck: true,
            strict: true,
            noEmit: true,
            esModuleInterop: true,
            module: 'esnext',
            moduleResolution: 'bundler',
            resolveJsonModule: true,
            isolatedModules: true,
            jsx: 'preserve',
            incremental: true,
            plugins: [{ name: 'next' }],
            paths: { '@/*': ['./src/*'] },
          },
          include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
          exclude: ['node_modules'],
        },
        null,
        2,
      )}\n`,
    });
  }

  if (useTailwind) {
    files.push({
      path: joinTemplatePath(prefix, 'postcss.config.mjs'),
      content: 'export default {\n  plugins: {\n    "@tailwindcss/postcss": {},\n  },\n};\n',
    });
  }

  if (hasStandalonePg) {
    files.push({
      path: joinTemplatePath(prefix, `src/lib/db.${codeExt}`),
      content: [
        "import { Pool } from 'pg';",
        '',
        'export const pool = new Pool({',
        "  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres',",
        '});',
        '',
      ].join('\n'),
    });
  }

  return files;
}

function buildNextPageContent(
  config: ProjectConfig,
  hasBackend: boolean,
  useTailwind: boolean,
): string {
  const cardClass = useTailwind
    ? ' className="max-w-lg w-full rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4"'
    : ' className="card"';

  if (!hasBackend) {
    return [
      'export default function HomePage() {',
      '  return (',
      `    <main${cardClass}>`,
      `      <h1${useTailwind ? ' className="text-2xl font-bold"' : ''}>${config.projectName}</h1>`,
      `      <p${useTailwind ? ' className="text-slate-600"' : ''}>`,
      '        Next.js App Router starter generated with ScaFlow.',
      '      </p>',
      '    </main>',
      '  );',
      '}',
      '',
    ].join('\n');
  }

  return [
    "'use client';",
    '',
    "import { useEffect, useState } from 'react';",
    '',
    "const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';",
    '',
    'export default function HomePage() {',
    "  const [apiMessage, setApiMessage] = useState('Connecting to Express API...');",
    '',
    '  useEffect(() => {',
    '    fetch(`${API_URL}/api/hello`)',
    '      .then((res) => res.json())',
    '      .then((data) => setApiMessage(data.message))',
    "      .catch(() => setApiMessage('Could not reach Express API on ' + API_URL));",
    '  }, []);',
    '',
    '  return (',
    `    <main${cardClass}>`,
    `      <h1${useTailwind ? ' className="text-2xl font-bold"' : ''}>${config.projectName}</h1>`,
    `      <p${useTailwind ? ' className="text-slate-600"' : ''}>`,
    '        Next.js App Router + Express.js full-stack app.',
    '      </p>',
    `      <p${useTailwind ? ' className="rounded-md bg-slate-100 p-3 text-sm font-mono"' : ''}>`,
    '        API: {apiMessage}',
    '      </p>',
    '    </main>',
    '  );',
    '}',
    '',
  ].join('\n');
}

function buildReactViteFiles(config: ProjectConfig, prefix: string): GeneratedFile[] {
  const isTs = config.language === 'typescript';
  const useTailwind = config.styling === 'tailwind';
  const hasBackend = config.backend === 'express';
  const ext = isTs ? 'tsx' : 'jsx';
  const viteConfigExt = isTs ? 'ts' : 'js';
  const name = isFullStack(config) ? `${config.projectName}-web` : config.projectName;

  const devDependencies: Record<string, string> = {
    '@vitejs/plugin-react': '^4.3.4',
    vite: '^6.0.5',
  };
  if (isTs) {
    devDependencies['@types/react'] = '^19.0.0';
    devDependencies['@types/react-dom'] = '^19.0.0';
    devDependencies.typescript = '^5.7.2';
  }
  if (useTailwind) {
    devDependencies['@tailwindcss/vite'] = '^4.0.0';
    devDependencies.tailwindcss = '^4.0.0';
  }

  const vitePlugins = useTailwind ? '[react(), tailwindcss()]' : '[react()]';
  const tailwindImport = useTailwind ? "import tailwindcss from '@tailwindcss/vite';\n" : '';

  const files: GeneratedFile[] = [
    {
      path: joinTemplatePath(prefix, 'package.json'),
      content: `${JSON.stringify(
        {
          name,
          version: '0.1.0',
          private: true,
          type: 'module',
          scripts: {
            dev: 'vite',
            build: isTs ? 'tsc -b && vite build' : 'vite build',
            preview: 'vite preview',
            start: 'vite preview',
          },
          dependencies: {
            react: '^19.0.0',
            'react-dom': '^19.0.0',
          },
          devDependencies,
        },
        null,
        2,
      )}\n`,
    },
    {
      path: joinTemplatePath(prefix, `vite.config.${viteConfigExt}`),
      content: [
        "import { defineConfig } from 'vite';",
        "import react from '@vitejs/plugin-react';",
        tailwindImport,
        'export default defineConfig({',
        `  plugins: ${vitePlugins},`,
        '});',
        '',
      ].join('\n'),
    },
    {
      path: joinTemplatePath(prefix, 'index.html'),
      content: [
        '<!doctype html>',
        '<html lang="en">',
        '  <head>',
        '    <meta charset="UTF-8" />',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        `    <title>${config.projectName}</title>`,
        '  </head>',
        useTailwind
          ? '  <body class="min-h-screen bg-slate-50 text-slate-900 antialiased flex items-center justify-center p-6">'
          : '  <body>',
        '    <div id="root"></div>',
        `    <script type="module" src="/src/main.${ext}"></script>`,
        '  </body>',
        '</html>',
        '',
      ].join('\n'),
    },
    {
      path: joinTemplatePath(prefix, 'src/index.css'),
      content: buildCss(useTailwind),
    },
    {
      path: joinTemplatePath(prefix, `src/main.${ext}`),
      content: [
        "import { StrictMode } from 'react';",
        "import { createRoot } from 'react-dom/client';",
        "import './index.css';",
        "import App from './App.js';",
        '',
        `createRoot(document.getElementById('root')${isTs ? '!' : ''}).render(`,
        '  <StrictMode>',
        '    <App />',
        '  </StrictMode>,',
        ');',
        '',
      ].join('\n'),
    },
    {
      path: joinTemplatePath(prefix, `src/App.${ext}`),
      content: buildViteAppContent(config, hasBackend, useTailwind),
    },
  ];

  if (isTs) {
    files.push({
      path: joinTemplatePath(prefix, 'tsconfig.json'),
      content: `${JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            useDefineForClassFields: true,
            lib: ['ES2022', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            skipLibCheck: true,
            moduleResolution: 'Bundler',
            allowImportingTsExtensions: true,
            isolatedModules: true,
            noEmit: true,
            jsx: 'react-jsx',
            strict: true,
          },
          include: ['src'],
        },
        null,
        2,
      )}\n`,
    });
  }

  return files;
}

function buildViteAppContent(
  config: ProjectConfig,
  hasBackend: boolean,
  useTailwind: boolean,
): string {
  const cardClass = useTailwind
    ? ' className="max-w-lg w-full rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4"'
    : ' className="card"';

  if (!hasBackend) {
    return [
      'export default function App() {',
      '  return (',
      `    <main${cardClass}>`,
      `      <h1${useTailwind ? ' className="text-2xl font-bold"' : ''}>${config.projectName}</h1>`,
      `      <p${useTailwind ? ' className="text-slate-600"' : ''}>`,
      '        React + Vite starter generated with ScaFlow.',
      '      </p>',
      '    </main>',
      '  );',
      '}',
      '',
    ].join('\n');
  }

  return [
    "import { useEffect, useState } from 'react';",
    '',
    "const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';",
    '',
    'export default function App() {',
    "  const [apiMessage, setApiMessage] = useState('Connecting to Express API...');",
    '',
    '  useEffect(() => {',
    '    fetch(`${API_URL}/api/hello`)',
    '      .then((res) => res.json())',
    '      .then((data) => setApiMessage(data.message))',
    "      .catch(() => setApiMessage('Could not reach Express API on ' + API_URL));",
    '  }, []);',
    '',
    '  return (',
    `    <main${cardClass}>`,
    `      <h1${useTailwind ? ' className="text-2xl font-bold"' : ''}>${config.projectName}</h1>`,
    `      <p${useTailwind ? ' className="text-slate-600"' : ''}>`,
    '        React + Vite + Express.js full-stack app.',
    '      </p>',
    `      <p${useTailwind ? ' className="rounded-md bg-slate-100 p-3 text-sm font-mono"' : ''}>`,
    '        API: {apiMessage}',
    '      </p>',
    '    </main>',
    '  );',
    '}',
    '',
  ].join('\n');
}

/**
 * Generate frontend files when frontend !== 'none'.
 */
export function buildFrontendFiles(config: ProjectConfig): GeneratedFile[] {
  if (config.frontend === 'none') {
    return [];
  }

  const prefix = getFrontendPrefix(config);

  if (config.frontend === 'nextjs') {
    return buildNextJsFiles(config, prefix);
  }

  return buildReactViteFiles(config, prefix);
}
