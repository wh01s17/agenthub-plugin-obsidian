// Runs a short-lived command that prints one JSON document (e.g. `agy usage --json`, ADR-044) and
// parses it. Any failure (missing binary, non-zero exit, bad JSON, timeout) gives `null`.

import { spawnProcess, type ProcessRegistry } from './ProcessRunner';
import type { Env } from './ShellEnv';

export interface CommandJsonOptions {
  command: string;
  args: readonly string[];
  env: Env;
  cwd: string;
  registry?: ProcessRegistry;
  timeoutMs?: number;
  /** Output beyond this is not JSON we want. */
  maxBytes?: number;
}

export async function readCommandJson(options: CommandJsonOptions): Promise<unknown> {
  const maxBytes = options.maxBytes ?? 1024 * 1024;
  let child;
  try {
    child = spawnProcess(
      { command: options.command, args: [...options.args], cwd: options.cwd, env: options.env },
      options.registry,
    );
  } catch {
    return null;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  child.stdout.on('data', (chunk: Buffer) => {
    size += chunk.length;
    if (size <= maxBytes) chunks.push(chunk);
  });
  // `exit` can come before the last stdout chunk: wait for both.
  const drained = new Promise<void>((resolve) => child.stdout.once('close', () => resolve()));
  child.stdin.end();

  let timer: number | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = window.setTimeout(() => resolve(null), options.timeoutMs ?? 15_000);
  });
  try {
    const exit = await Promise.race([
      Promise.all([child.exited, drained]).then(([info]) => info),
      timeout,
    ]);
    if (!exit || exit.code !== 0 || size > maxBytes) return null;
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
    void child.kill(500);
  }
}
