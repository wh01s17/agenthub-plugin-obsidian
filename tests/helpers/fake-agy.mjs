#!/usr/bin/env node
// Stand-in for `agy usage --json` (ADR-044): prints the recorded fixture, or misbehaves on request.
import { readFileSync } from 'node:fs';

const mode = process.env.FAKE_AGY_MODE ?? 'ok';
if (process.argv.slice(2).join(' ') !== 'usage --json') process.exit(2);
if (mode === 'silent') setInterval(() => undefined, 1000);
else if (mode === 'fail') process.exit(1);
else if (mode === 'garbage') process.stdout.write('not json');
else process.stdout.write(readFileSync(new URL('../fixtures/agy-usage.json', import.meta.url)));
