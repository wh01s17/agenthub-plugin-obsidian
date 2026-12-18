// Moves custom agents that ran Antigravity (added by hand before the built-in preset existed) onto
// the built-in `antigravity` agent (ADR-045). Pure functions; no `obsidian` import. Works on any
// path style, since `data.json` can be synced between Windows, macOS and Linux devices.

import type { AgentConfig } from '../settings/settings';

/** Community ACP wrappers around `agy` (npm and PyPI). The built-in `agy acp` replaces them. */
const ADAPTER_PACKAGES = new Set(['agy-agent-acp', 'google-antigravity-acp', 'agy-acp']);
/** Package runners: `npx pkg`, `bunx pkg`, `uvx pkg`, `pnpm dlx pkg`, `pipx run pkg`… */
const RUNNERS = new Set(['npx', 'pnpx', 'bunx', 'uvx', 'pnpm', 'yarn', 'npm', 'bun', 'pipx', 'uv']);
const POSIX_SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'fish']);
const POWERSHELLS = new Set(['powershell', 'pwsh']);

/**
 * Folders where `agy` is found without a path: the official installers' and the usual system or
 * Homebrew ones (the command resolver searches PATH, the login shell and the installer folders).
 */
const STANDARD_DIRS = [
  /[\\/]\.local[\\/]bin$/i,
  /[\\/]appdata[\\/]local[\\/]agy[\\/]bin$/i,
  /^\/(usr\/(local\/)?)?bin$/,
  /^\/opt\/homebrew\/bin$/,
  /[\\/]\.?linuxbrew[\\/]bin$/,
];

/** Lower-case file name without folders or an executable extension, for any path style. */
export function commandName(path: string): string {
  const base = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1);
  return base.toLowerCase().replace(/\.(exe|cmd|bat|ps1|sh)$/, '');
}

/** Splits a command line on spaces, honouring single and double quotes. */
export function splitCommandLine(line: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: string | null = null;
  let started = false;
  for (const char of line) {
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/.test(char)) {
      if (started || current) tokens.push(current);
      current = '';
      started = false;
    } else {
      current += char;
    }
  }
  if (started || current) tokens.push(current);
  return tokens;
}

/**
 * The command to keep: a bare `agy` unless the path points somewhere unusual. Paths with `~`,
 * `%VAR%` or `$VAR` were never expanded by the spawn, and paths in standard folders may belong to
 * another device (synced vault); a bare `agy` works on every system.
 */
export function portableAgyCommand(path: string): string {
  const separator = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'));
  if (separator === -1) return 'agy';
  if (/[~%$]/.test(path)) return 'agy';
  const dir = path.slice(0, separator);
  return STANDARD_DIRS.some((pattern) => pattern.test(dir)) ? 'agy' : path;
}

/** Package name of a runner argument: `agy-agent-acp@1.2.0` → `agy-agent-acp`. */
const packageName = (token: string) => commandName(token.replace(/(?!^)@[^@/]*$/, ''));

export interface AntigravityMatch {
  /** `agy`, or an unusual absolute path to it. */
  command: string;
  /** Flags for `agy acp` besides `acp` itself (only for direct `agy acp` commands). */
  extraArgs: string[];
  via: 'direct' | 'adapter';
}

/** Whether a command runs Antigravity over ACP, and how to run it with the built-in preset. */
export function matchAntigravity(
  command: string,
  args: readonly string[],
  depth = 0,
): AntigravityMatch | null {
  // The whole command line typed in the command field (`agy acp`), unless it is a path with spaces.
  const tokens =
    args.length === 0 && /\s/.test(command.trim()) && commandName(command.trim()) !== 'agy'
      ? splitCommandLine(command.trim())
      : [command.trim(), ...args];
  const [head = '', ...rest] = tokens;
  const name = commandName(head);

  if (name === 'agy') {
    const acp = rest.indexOf('acp');
    if (acp === -1) return null;
    return {
      command: portableAgyCommand(head),
      extraArgs: [...rest.slice(0, acp), ...rest.slice(acp + 1)],
      via: 'direct',
    };
  }
  if (ADAPTER_PACKAGES.has(name)) return { command: 'agy', extraArgs: [], via: 'adapter' };
  if (RUNNERS.has(name) && rest.some((token) => ADAPTER_PACKAGES.has(packageName(token)))) {
    return { command: 'agy', extraArgs: [], via: 'adapter' };
  }

  if (depth > 1) return null;
  const inner = shellPayload(name, rest);
  return inner ? matchAntigravity(inner, [], depth + 1) : null;
}

/** The command a shell wrapper runs (`cmd /c …`, `bash -lc "…"`, `pwsh -Command …`). */
function shellPayload(shell: string, args: readonly string[]): string | null {
  const at = (predicate: (arg: string) => boolean) => {
    const index = args.findIndex(predicate);
    return index === -1 ? null : args.slice(index + 1);
  };
  let rest: readonly string[] | null = null;
  if (shell === 'cmd') rest = at((arg) => /^\/[ck]$/i.test(arg));
  else if (POSIX_SHELLS.has(shell)) rest = at((arg) => /^-[a-z]*c[a-z]*$/i.test(arg));
  else if (POWERSHELLS.has(shell)) rest = at((arg) => /^-c(ommand)?$/i.test(arg));
  // `wsl agy acp` runs a Linux `agy` inside WSL: not the Windows command, so it is left alone.
  if (!rest || rest.length === 0) return null;
  return POSIX_SHELLS.has(shell) ? (rest[0] ?? null) : rest.join(' ');
}

export interface AgentListState<Options = unknown> {
  agents: AgentConfig[];
  defaultAgentId: string;
  knownConfigOptions: Record<string, Options[]>;
  /** Old agent id → current id, for saved sessions of agents that were merged. */
  agentAliases: Record<string, string>;
}

const sameArgs = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value, i) => value === b[i]);

/**
 * Merges custom Antigravity agents into the built-in one: its command (portable), extra `agy acp`
 * flags, environment, initial options, enabled state and place in the list. A built-in agent the
 * user already changed wins and only takes over the ids. Idempotent.
 */
export function migrateCustomAntigravity<Options, S extends AgentListState<Options>>(
  state: S,
  preset: AgentConfig,
): S {
  const matches = new Map(
    state.agents.flatMap((agent) => {
      if (agent.builtin) return [];
      const match = matchAntigravity(agent.command, agent.args);
      return match ? [[agent.id, match] as const] : [];
    }),
  );
  if (matches.size === 0) return state;

  const customs = state.agents.filter((agent) => matches.has(agent.id));
  const source = customs.find((agent) => agent.enabled) ?? customs[0];
  const match = source && matches.get(source.id);
  if (!source || !match) return state;

  const saved = state.agents.find((agent) => agent.builtin && agent.id === preset.id);
  const builtin = saved ?? { ...preset };
  const changedByUser =
    saved !== undefined &&
    (saved.command !== preset.command ||
      !sameArgs(saved.args, preset.args) ||
      Object.keys(saved.env).length > 0);
  const merged: AgentConfig = changedByUser
    ? { ...builtin }
    : {
        ...builtin,
        command: match.command,
        args: [...preset.args, ...match.extraArgs],
        env: { ...source.env },
        config: { ...source.config, ...builtin.config },
      };
  merged.enabled = builtin.enabled || customs.some((agent) => agent.enabled);

  // The merged agent takes the place of the first custom one; the others and the old copy go.
  const firstCustom = state.agents.findIndex((agent) => matches.has(agent.id));
  const agents: AgentConfig[] = [];
  state.agents.forEach((agent, index) => {
    if (index === firstCustom) agents.push(merged);
    else if (!matches.has(agent.id) && !(agent.builtin && agent.id === preset.id)) {
      agents.push(agent);
    }
  });

  const knownConfigOptions = { ...state.knownConfigOptions };
  const sourceOptions = knownConfigOptions[source.id];
  if (!knownConfigOptions[preset.id] && sourceOptions)
    knownConfigOptions[preset.id] = sourceOptions;
  const agentAliases = { ...state.agentAliases };
  for (const id of matches.keys()) {
    delete knownConfigOptions[id];
    agentAliases[id] = preset.id;
  }
  return {
    ...state,
    agents,
    defaultAgentId: matches.has(state.defaultAgentId) ? preset.id : state.defaultAgentId,
    knownConfigOptions,
    agentAliases,
  };
}
