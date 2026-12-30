import { spinner } from '@clack/prompts';

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  brightCyan: '\x1b[96m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  green: '\x1b[32m',
} as const;

function useColor(): boolean {
  if (process.env.NO_COLOR !== undefined) {
    return false;
  }
  return process.stdout.isTTY !== false;
}

function paint(text: string, ...codes: string[]): string {
  if (!useColor() || codes.length === 0) {
    return text;
  }
  return `${codes.join('')}${text}${ANSI.reset}`;
}

const BANNER_LINES = [
  '  ____                  _____  _                 ',
  ' / ___|   ___   __ _   |  ___|| |  ___  __      __',
  ' \\___ \\  / __| / _` |  | |_   | | / _ \\ \\ \\ /\\ / /',
  '  ___) || (__ | (_| |  |  _|  | || (_) | \\ V  V / ',
  ' |____/  \\___| \\__,_|  |_|    |_| \\___/   \\_/\\_/  ',
];

/**
 * Render the stylized ScaFlow block-font banner and tagline.
 */
export function renderBanner(): string {
  const palette = [ANSI.brightCyan, ANSI.cyan, ANSI.cyan, ANSI.blue, ANSI.magenta];
  const coloredArt = BANNER_LINES.map((line, idx) =>
    paint(line, ANSI.bold, palette[idx % palette.length]),
  ).join('\n');

  const tagline = paint('  Full-stack web app scaffolding, fast and minimal.', ANSI.dim);
  return `\n${coloredArt}\n${tagline}\n`;
}

/**
 * Print the ScaFlow banner to stdout.
 */
export function printBanner(): void {
  console.log(renderBanner());
}

/**
 * Run a task with a smooth @clack/prompts spinner animation.
 * Keeps a brief minimum frame window on interactive TTYs so fast steps animate cleanly.
 */
export async function withLoader<T>(
  startMessage: string,
  stopMessage: string | ((result: T) => string),
  task: () => Promise<T> | T,
  minDurationMs: number = process.stdout.isTTY ? 450 : 0,
): Promise<T> {
  const spin = spinner({ indicator: 'dots' });
  spin.start(startMessage);

  const startedAt = Date.now();
  try {
    const result = await task();
    const elapsed = Date.now() - startedAt;
    if (minDurationMs > elapsed) {
      await new Promise((resolve) => setTimeout(resolve, minDurationMs - elapsed));
    }
    const finalMessage = typeof stopMessage === 'function' ? stopMessage(result) : stopMessage;
    spin.stop(paint(finalMessage, ANSI.green));
    return result;
  } catch (error) {
    spin.stop('Failed');
    throw error;
  }
}
