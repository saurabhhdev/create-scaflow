#!/usr/bin/env node
import { log } from '@clack/prompts';
import { runCli } from './cli.js';

runCli().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  log.error(message);
  process.exit(1);
});
