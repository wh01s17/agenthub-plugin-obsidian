// How to get each built-in agent's command on Windows, macOS and Linux (ADR-043). Plain data so the
// chat view and the settings tab show the same steps; no `obsidian` import.

import type { AgentConfig } from '../settings/settings';

export type GuidePlatform = 'windows' | 'macos' | 'linux';

export const GUIDE_PLATFORMS: readonly GuidePlatform[] = ['windows', 'macos', 'linux'];

/** Where a command is typed: a terminal (bash/zsh), PowerShell or the Windows command prompt. */
export type GuideShell = 'terminal' | 'powershell' | 'cmd';

export interface InstallCommand {
  command: string;
  shell: GuideShell;
}

export interface SetupGuide {
  /** Uses `npx`/`npm`: Node.js must be installed first. */
  needsNode?: boolean;
  /** Install commands per platform, the recommended one first. */
  install: Partial<Record<GuidePlatform, InstallCommand[]>>;
  /** Folders the installer puts the command in (`~` and `%VAR%` expanded by `expandDir`). */
  binDirs?: Partial<Record<GuidePlatform, string[]>>;
  /** Official installation docs. */
  docsUrl?: string;
}

export const NODE_DOWNLOAD_URL = 'https://nodejs.org/en/download';

const terminal = (command: string): InstallCommand => ({ command, shell: 'terminal' });
const powershell = (command: string): InstallCommand => ({ command, shell: 'powershell' });
const cmd = (command: string): InstallCommand => ({ command, shell: 'cmd' });

/** The same npm command on every platform. */
function npmEverywhere(pkg: string): SetupGuide['install'] {
  return {
    windows: [powershell(`npm i -g ${pkg}`)],
    macos: [terminal(`npm i -g ${pkg}`)],
    linux: [terminal(`npm i -g ${pkg}`)],
  };
}

/** Keyed by built-in agent id (`AGENT_PRESETS`). */
export const SETUP_GUIDES: Readonly<Record<string, SetupGuide>> = {
  // ✅ antigravity.google/docs/cli (2026-12-18): installers put `agy` in these folders.
  antigravity: {
    install: {
      windows: [
        powershell('irm https://antigravity.google/cli/install.ps1 | iex'),
        cmd(
          'curl -fsSL https://antigravity.google/cli/install.cmd -o install.cmd && install.cmd && del install.cmd',
        ),
      ],
      macos: [terminal('curl -fsSL https://antigravity.google/cli/install.sh | bash')],
      linux: [terminal('curl -fsSL https://antigravity.google/cli/install.sh | bash')],
    },
    binDirs: {
      windows: ['%LOCALAPPDATA%\\agy\\bin'],
      macos: ['~/.local/bin'],
      linux: ['~/.local/bin'],
    },
    docsUrl: 'https://antigravity.google/docs/cli/',
  },
  // The preset runs the adapter with `npx`; Claude Code itself is needed to log in.
  'claude-acp': {
    needsNode: true,
    install: {
      windows: [powershell('irm https://claude.ai/install.ps1 | iex')],
      macos: [terminal('curl -fsSL https://claude.ai/install.sh | bash')],
      linux: [terminal('curl -fsSL https://claude.ai/install.sh | bash')],
    },
    docsUrl: 'https://code.claude.com/docs/en/setup',
  },
  'codex-acp': {
    needsNode: true,
    install: npmEverywhere('@openai/codex'),
    docsUrl: 'https://developers.openai.com/codex/cli',
  },
  opencode: {
    install: {
      windows: [powershell('npm i -g opencode-ai')],
      macos: [terminal('curl -fsSL https://opencode.ai/install | bash')],
      linux: [terminal('curl -fsSL https://opencode.ai/install | bash')],
    },
    docsUrl: 'https://opencode.ai/docs/',
  },
  gemini: {
    needsNode: true,
    install: npmEverywhere('@google/gemini-cli'),
    docsUrl: 'https://github.com/google-gemini/gemini-cli',
  },
  copilot: {
    needsNode: true,
    install: npmEverywhere('@github/copilot'),
    docsUrl: 'https://docs.github.com/en/copilot/how-tos/set-up/install-copilot-cli',
  },
  grok: {
    needsNode: true,
    install: npmEverywhere('@xai-official/grok'),
  },
};

/** The guide for an agent: its own, or one built from the custom agent's install command. */
export function setupGuideFor(
  agent: Pick<AgentConfig, 'id' | 'builtin' | 'installCommand'>,
): SetupGuide | undefined {
  const known = agent.builtin ? SETUP_GUIDES[agent.id] : undefined;
  if (known) return known;
  const command = agent.installCommand?.trim();
  if (!command) return undefined;
  return {
    install: {
      windows: [powershell(command)],
      macos: [terminal(command)],
      linux: [terminal(command)],
    },
  };
}

export function guidePlatform(platform: string): GuidePlatform {
  if (platform === 'win32') return 'windows';
  if (platform === 'darwin') return 'macos';
  return 'linux';
}

/** Expands `~` and `%VAR%`; `null` when a variable is not set. */
export function expandDir(dir: string, env: Record<string, string | undefined>): string | null {
  let missing = false;
  const home = env.HOME ?? env.USERPROFILE;
  let result = dir.replace(/%([A-Z_]+)%/gi, (_, name: string) => {
    const value = env[name] ?? env[name.toUpperCase()];
    if (!value) missing = true;
    return value ?? '';
  });
  if (result === '~' || result.startsWith('~/')) {
    if (!home) return null;
    result = home.replace(/[\\/]+$/, '') + result.slice(1);
  }
  return missing ? null : result;
}

/**
 * Folders official installers use, searched last when a command is not in PATH: an app started
 * from the desktop often lacks `~/.local/bin`, and a new Windows PATH needs a restart.
 */
export function installerBinDirs(
  platform: string,
  env: Record<string, string | undefined>,
): string[] {
  const target = guidePlatform(platform);
  const dirs = Object.values(SETUP_GUIDES).flatMap((guide) => guide.binDirs?.[target] ?? []);
  return [...new Set(dirs.flatMap((dir) => expandDir(dir, env) ?? []))];
}

/** A built-in agent its vendor replaced: shown as legacy, with a pointer to the successor (T15.6). */
export interface LegacyInfo {
  /** Id of the built-in agent that replaces it. */
  replacedBy: string;
  /** Official announcement. */
  url: string;
}

export const LEGACY_AGENTS: Readonly<Record<string, LegacyInfo>> = {
  // ✅ developers.googleblog.com (2026-05-19): Gemini CLI moves to Antigravity CLI; since 2026-06-18
  // it no longer serves personal accounts (free, AI Pro/Ultra), only paid API keys.
  gemini: {
    replacedBy: 'antigravity',
    url: 'https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/',
  },
};

export function legacyInfo(agent: Pick<AgentConfig, 'id' | 'builtin'>): LegacyInfo | undefined {
  return agent.builtin ? LEGACY_AGENTS[agent.id] : undefined;
}
