import { intro, log, note, outro } from '@clack/prompts';
import pkg from '../package.json' with { type: 'json' };
import type { ProjectConfig } from './config/types.js';
import { generateProject } from './generator/index.js';
import { installProjectDependencies } from './installer/index.js';
import { collectProjectConfig } from './prompts/index.js';
import { printBanner, withLoader } from './ui/index.js';

export interface CliArgs {
  help: boolean;
  version: boolean;
  projectName?: string;
}

/**
 * Parse command-line arguments passed after the script name.
 */
export function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    help: false,
    version: false,
  };

  for (const token of argv) {
    if (token === '-h' || token === '--help') {
      args.help = true;
      continue;
    }

    if (token === '-v' || token === '--version') {
      args.version = true;
      continue;
    }

    if (token.startsWith('-')) {
      throw new Error(`Unknown option: ${token}`);
    }

    if (!args.projectName) {
      args.projectName = token;
    } else {
      throw new Error(`Unexpected argument: ${token}`);
    }
  }

  return args;
}

/**
 * Return formatted CLI usage instructions.
 */
export function getHelpText(): string {
  return [
    'ScaFlow — Scaffold full-stack web applications',
    '',
    'Usage:',
    '  npx create-scaflow [project-name] [options]',
    '',
    'Options:',
    '  -h, --help       Show this help message',
    '  -v, --version    Show CLI version',
  ].join('\n');
}

/**
 * Format a human-readable summary of the selected project configuration.
 */
export function formatConfigSummary(config: ProjectConfig): string {
  const lines = [
    `Project:  ${config.projectName}`,
    `Frontend: ${config.frontend}`,
    `Backend:  ${config.backend}`,
    `Database: ${config.database}`,
    `Language: ${config.language}`,
  ];

  if (config.frontend !== 'none') {
    lines.push(`Styling:  ${config.styling}`);
  }

  lines.push(`Install:  ${config.installDependencies ? 'npm install' : 'skip'}`);
  return lines.join('\n');
}

/**
 * Execute the ScaFlow CLI entrypoint.
 */
export async function runCli(argv: string[] = process.argv.slice(2)): Promise<void> {
  const parsed = parseArgs(argv);

  if (parsed.help) {
    console.log(getHelpText());
    return;
  }

  if (parsed.version) {
    console.log(pkg.version);
    return;
  }

  printBanner();
  intro(`ScaFlow v${pkg.version}`);

  const config = await collectProjectConfig(parsed.projectName);
  if (!config) {
    return;
  }

  note(formatConfigSummary(config), 'Selected Configuration');

  await withLoader(
    'Scaffolding project files...',
    (result) => `Generated ${result.fileCount} files in ${config.projectName}`,
    () => generateProject(config),
  );

  let installed = false;
  if (config.installDependencies) {
    const installResult = await withLoader(
      'Installing dependencies with npm...',
      (res) => (res.success ? 'Dependencies installed' : 'Dependency installation failed'),
      () => installProjectDependencies(config.targetDir),
      0,
    );

    if (installResult.success) {
      installed = true;
    } else {
      log.warn(
        `Could not install dependencies automatically (${installResult.error ?? 'unknown error'}). Run "npm install" manually.`,
      );
    }
  }

  const nextSteps = [`cd ${config.projectName}`, 'cp .env.example .env'];
  if (!installed) {
    nextSteps.push('npm install');
  }
  nextSteps.push('npm run dev');

  note(nextSteps.join('\n'), 'Next Steps');
  outro('Project scaffolded successfully!');
}
