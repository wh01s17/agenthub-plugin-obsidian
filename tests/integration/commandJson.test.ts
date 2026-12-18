import { describe, expect, it } from 'vitest';
import { antigravityLimits } from '../../src/core/limits';
import { readCommandJson } from '../../src/process/commandJson';
import { ProcessRegistry } from '../../src/process/ProcessRunner';

const FAKE = 'tests/helpers/fake-agy.mjs';
const run = (mode: string, timeoutMs?: number) =>
  readCommandJson({
    command: FAKE,
    args: ['usage', '--json'],
    env: { ...process.env, FAKE_AGY_MODE: mode },
    cwd: process.cwd(),
    registry: new ProcessRegistry(),
    timeoutMs,
  });

describe('readCommandJson (ADR-044)', () => {
  it('reads `agy usage --json` into limits', async () => {
    expect(antigravityLimits(await run('ok'))).toEqual({
      weekly: { usedPercent: expect.closeTo(2.97, 2) as number, resetsAt: 1798220837000 },
    });
  });

  it('gives null on a failed exit, bad JSON, a timeout or a missing command', async () => {
    await expect(run('fail')).resolves.toBeNull();
    await expect(run('garbage')).resolves.toBeNull();
    await expect(run('silent', 300)).resolves.toBeNull();
    await expect(
      readCommandJson({ command: '/nonexistent/agy', args: [], env: process.env, cwd: '.' }),
    ).resolves.toBeNull();
  });
});
