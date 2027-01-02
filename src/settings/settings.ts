// Plugin settings: schema, defaults, agent presets and migration of what `loadData()` returns.
// Settings are validated field by field so one bad value never resets the rest (plan §4.12).

import { z } from 'zod';
import { migrateCustomAntigravity } from '../agents/antigravityMigration';
import { legacyInfo } from '../agents/setupGuides';

export const AgentConfigSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  enabled: z.boolean(),
  /** Only `acp` is implemented; direct-mode transports arrive in Fase 5. */
  transport: z.enum(['acp', 'claude-native', 'codex-native']),
  command: z.string().min(1),
  args: z.array(z.string()),
  /** Stored in plain text in data.json; the settings UI warns about secrets. */
  env: z.record(z.string(), z.string()),
  /** Initial values for the agent's config options, e.g. `{ mode: 'default' }`. */
  config: z.record(z.string(), z.string()),
  /** Command the user can run to install the agent (shown when it is missing). */
  installCommand: z.string().optional(),
  /** Command the user can run to log in (shown when the agent asks for auth). */
  loginCommand: z.string().optional(),
  /** Shipped with the plugin (cannot be deleted, only disabled). */
  builtin: z.boolean(),
});

export type AgentConfig = z.infer<typeof AgentConfigSchema>;

const ConfigOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  category: z.string().optional(),
  currentValue: z.string(),
  options: z.array(
    z.object({ value: z.string(), name: z.string(), description: z.string().optional() }),
  ),
});

const SettingsSchema = z.object({
  schemaVersion: z.literal(1),
  defaultAgentId: z.string(),
  agents: z.array(AgentConfigSchema),
  /** Where agents run: the vault root, the folder of the note open when the session starts, or a fixed folder. */
  cwdMode: z.enum(['vault', 'active-note-folder', 'custom']),
  customCwd: z.string(),
  vaultInstructions: z.string(),
  /** Attach the active note to each message by default (it can be toggled per message). */
  includeActiveNote: z.boolean(),
  sendWith: z.enum(['enter', 'mod-enter']),
  showThoughts: z.boolean(),
  debugPanel: z.boolean(),
  historyEnabled: z.boolean(),
  maxSessions: z.number().int().min(1).max(10000),
  /** Vault folder for exported sessions. */
  exportFolder: z.string(),
  /** Minutes without activity before an agent process is stopped (0 = never). */
  idleTimeoutMin: z.number().int().min(0).max(1440),
  /** Sessions that may run a turn at the same time; others wait (0 = no limit, ADR-034). */
  maxWorkingAgents: z.number().int().min(0).max(20),
  /** Notice when two sessions edit the same file (ADR-034). */
  warnEditConflicts: z.boolean(),
  /** Options each agent announced at start-up, shown before it starts again (not user-facing). */
  knownConfigOptions: z.record(z.string(), z.array(ConfigOptionSchema)),
  /** Ids of agents merged into another (old → new), so saved sessions still open (ADR-045). */
  agentAliases: z.record(z.string(), z.string()),
  /** Ask the login shell for PATH when a command is not found (ADR-017). */
  resolveLoginShell: z.boolean(),
  /** Directories put first in PATH for agent commands. */
  extraPath: z.array(z.string()),
  // Appearance (ADR-032): applied as data attributes on the view, so every theme still applies.
  /** User messages as right-aligned bubbles, accent cards, or plain terminal-like lines. */
  messageStyle: z.enum(['bubbles', 'cards', 'plain']),
  density: z.enum(['compact', 'comfortable']),
  chatFontSize: z.enum(['small', 'medium', 'large']),
  /** Focus rings and highlights follow the agent's color or the theme accent. */
  accentColor: z.enum(['agent', 'theme']),
  /** Where the agent's mode/model/effort selectors appear. */
  optionsPlacement: z.enum(['header', 'composer']),
  /** Open tool call details by default. */
  expandToolCalls: z.boolean(),
  /** Show context and cost usage in the status line. */
  showUsage: z.boolean(),
});

export type AgentHubSettings = z.infer<typeof SettingsSchema>;

/** Built-in agents (plan §5.4), with versions pinned per ADR-010 and facts from spike S2. */
export const AGENT_PRESETS: readonly AgentConfig[] = [
  {
    id: 'claude-acp',
    label: 'Claude Code',
    enabled: true,
    transport: 'acp',
    command: 'npx',
    args: ['-y', '@agentclientprotocol/claude-agent-acp@0.120.1'],
    env: {},
    config: {},
    installCommand: 'npm i -g @agentclientprotocol/claude-agent-acp',
    loginCommand: 'claude /login',
    builtin: true,
  },
  {
    id: 'codex-acp',
    label: 'Codex',
    enabled: true,
    transport: 'acp',
    command: 'npx',
    args: ['-y', '@agentclientprotocol/codex-acp@2.18.0'],
    env: {},
    config: {},
    installCommand: 'npm i -g @agentclientprotocol/codex-acp',
    loginCommand: 'codex login',
    builtin: true,
  },
  {
    // ✅ Antigravity CLI 1.6.0 ships its own ACP server: `agy acp` (handshake checked 2026-12-18:
    // images, load/resume; `session/new` answers -32000 until `agy login` has been run once).
    id: 'antigravity',
    label: 'Antigravity',
    enabled: true,
    transport: 'acp',
    command: 'agy',
    args: ['acp'],
    env: {},
    config: {},
    installCommand: 'curl -fsSL https://antigravity.google/cli/install.sh | bash',
    loginCommand: 'agy login',
    builtin: true,
  },
  {
    id: 'opencode',
    label: 'OpenCode',
    enabled: true,
    transport: 'acp',
    command: 'opencode',
    args: ['acp'],
    env: {},
    config: {},
    installCommand: 'npm i -g opencode-ai',
    loginCommand: 'opencode auth login',
    builtin: true,
  },
  {
    // ✅ GitHub Copilot CLI 1.0.95 speaks ACP with `--acp` (handshake checked 2026-10-11).
    id: 'copilot',
    label: 'GitHub Copilot',
    enabled: true,
    transport: 'acp',
    command: 'copilot',
    args: ['--acp'],
    env: {},
    config: {},
    installCommand: 'npm i -g @github/copilot',
    loginCommand: 'copilot login',
    builtin: true,
  },
  {
    // ✅ Grok CLI 1.0.5 (xAI) speaks ACP with `agent stdio` (handshake checked 2026-10-11).
    id: 'grok',
    label: 'Grok',
    enabled: true,
    transport: 'acp',
    command: 'grok',
    args: ['agent', 'stdio'],
    env: {},
    config: {},
    installCommand: 'npm i -g @xai-official/grok',
    loginCommand: 'grok login',
    builtin: true,
  },
  {
    // Legacy, last and disabled: Google replaced Gemini CLI with Antigravity CLI (T15.6).
    id: 'gemini',
    label: 'Gemini CLI',
    enabled: false,
    transport: 'acp',
    command: 'gemini',
    args: ['--acp'],
    env: {},
    config: {},
    installCommand: 'npm i -g @google/gemini-cli',
    loginCommand: 'gemini',
    builtin: true,
  },
];

export const DEFAULT_VAULT_INSTRUCTIONS = [
  'You are working inside an Obsidian vault (the working directory).',
  'Link notes with [[wikilinks]] and keep YAML frontmatter valid.',
  'Never modify the {{configDir}}/ folder (Obsidian settings).',
  'Prefer paths relative to the vault root.',
].join('\n');

/** Fills placeholders in the vault instructions; `{{configDir}}` is usually `.obsidian`. */
export function renderInstructions(template: string, vars: { configDir: string }): string {
  return template.replaceAll('{{configDir}}', vars.configDir);
}

export function defaultSettings(): AgentHubSettings {
  return {
    schemaVersion: 1,
    defaultAgentId: 'claude-acp',
    agents: AGENT_PRESETS.map((preset) => ({ ...preset })),
    cwdMode: 'vault',
    customCwd: '',
    vaultInstructions: DEFAULT_VAULT_INSTRUCTIONS,
    includeActiveNote: true,
    sendWith: 'enter',
    showThoughts: false,
    debugPanel: false,
    historyEnabled: true,
    maxSessions: 200,
    exportFolder: 'AgentHub',
    idleTimeoutMin: 15,
    maxWorkingAgents: 0,
    warnEditConflicts: true,
    knownConfigOptions: {},
    agentAliases: {},
    resolveLoginShell: true,
    extraPath: [],
    messageStyle: 'bubbles',
    density: 'comfortable',
    chatFontSize: 'small',
    accentColor: 'agent',
    optionsPlacement: 'composer',
    expandToolCalls: false,
    showUsage: true,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** `@scope/name@1.2.3` → `['@scope/name', '1.2.3']`; anything else → undefined. */
function pinnedPackage(arg: string): [string, string] | undefined {
  const match = /^(@?[^@\s]+)@(\d+\.\d+\.\d+(?:-[\w.]+)?)$/.exec(arg);
  return match ? [match[1] ?? '', match[2] ?? ''] : undefined;
}

/**
 * Saved built-in agents keep the adapter version they were created with, so a newer pin in
 * `AGENT_PRESETS` would never reach them. When the saved command differs from the preset only in
 * that pinned version, take the preset's (e.g. codex-acp 2.1.1 → 2.12.0: the model catalog the
 * server sends depends on the client version). Customised commands are left alone.
 */
function upgradePinnedAdapter(agent: AgentConfig): AgentConfig {
  const preset = AGENT_PRESETS.find((p) => p.id === agent.id);
  if (!agent.builtin || !preset || agent.command !== preset.command) return agent;
  if (agent.args.length !== preset.args.length) return agent;
  let changed = false;
  for (const [i, arg] of agent.args.entries()) {
    const target = preset.args[i] ?? '';
    if (arg === target) continue;
    const saved = pinnedPackage(arg);
    const pinned = pinnedPackage(target);
    if (!saved || !pinned || saved[0] !== pinned[0]) return agent;
    changed = true;
  }
  return changed ? { ...agent, args: [...preset.args] } : agent;
}

/** Legacy built-in agents go last (T15.6); the others keep their order. */
export function legacyLast<T extends Pick<AgentConfig, 'id' | 'builtin'>>(
  agents: readonly T[],
): T[] {
  return [
    ...agents.filter((agent) => !legacyInfo(agent)),
    ...agents.filter((agent) => legacyInfo(agent)),
  ];
}

/** Where a new custom agent goes: after the current ones but before the legacy ones. */
export function insertAgent(agents: AgentConfig[], agent: AgentConfig): void {
  const firstLegacy = agents.findIndex((a) => legacyInfo(a));
  if (firstLegacy === -1) agents.push(agent);
  else agents.splice(firstLegacy, 0, agent);
}

/** New presets that existing installs get enabled, as new installs do (ADR-043). */
const ENABLED_ON_UPGRADE: ReadonlySet<string> = new Set(['antigravity']);

/**
 * Turns whatever `loadData()` returned into valid settings. Invalid fields fall back to their
 * default, invalid agents are dropped, and presets added by newer plugin versions appear disabled
 * (except those in `ENABLED_ON_UPGRADE`).
 */
export function migrate(raw: unknown): AgentHubSettings {
  const defaults = defaultSettings();
  if (!isRecord(raw)) return defaults;

  const field = <K extends keyof AgentHubSettings>(key: K): AgentHubSettings[K] => {
    const parsed = SettingsSchema.shape[key].safeParse(raw[key]);
    // Zod infers each shape entry's output type; `key` ties it to the matching settings field.
    return parsed.success ? (parsed.data as AgentHubSettings[K]) : defaults[key];
  };

  const savedAgents = Array.isArray(raw.agents)
    ? raw.agents.flatMap((agent) => {
        const parsed = AgentConfigSchema.safeParse(agent);
        return parsed.success ? [upgradePinnedAdapter(parsed.data)] : [];
      })
    : defaults.agents;
  const known = new Set(savedAgents.map((agent) => agent.id));
  const newPresets = AGENT_PRESETS.filter((preset) => !known.has(preset.id)).map((preset) => ({
    ...preset,
    enabled: ENABLED_ON_UPGRADE.has(preset.id) && preset.enabled,
  }));
  const listed = Array.isArray(raw.agents) ? [...savedAgents, ...newPresets] : defaults.agents;
  const lists = {
    agents: listed,
    defaultAgentId: field('defaultAgentId'),
    knownConfigOptions: field('knownConfigOptions'),
    agentAliases: field('agentAliases'),
  };
  // Custom agents that ran Antigravity become the built-in one (ADR-045).
  const antigravity = AGENT_PRESETS.find((preset) => preset.id === 'antigravity');
  const merged = antigravity ? migrateCustomAntigravity(lists, antigravity) : lists;
  const agents = Array.isArray(raw.agents) ? legacyLast(merged.agents) : defaults.agents;
  const { defaultAgentId } = merged;
  return {
    schemaVersion: 1,
    defaultAgentId: agents.some((agent) => agent.id === defaultAgentId)
      ? defaultAgentId
      : (agents.find((agent) => agent.enabled)?.id ?? defaults.defaultAgentId),
    agents,
    cwdMode: field('cwdMode'),
    customCwd: field('customCwd'),
    vaultInstructions: field('vaultInstructions'),
    includeActiveNote: field('includeActiveNote'),
    sendWith: field('sendWith'),
    showThoughts: field('showThoughts'),
    debugPanel: field('debugPanel'),
    historyEnabled: field('historyEnabled'),
    maxSessions: field('maxSessions'),
    exportFolder: field('exportFolder'),
    idleTimeoutMin: field('idleTimeoutMin'),
    maxWorkingAgents: field('maxWorkingAgents'),
    warnEditConflicts: field('warnEditConflicts'),
    knownConfigOptions: merged.knownConfigOptions,
    agentAliases: merged.agentAliases,
    resolveLoginShell: field('resolveLoginShell'),
    extraPath: field('extraPath'),
    messageStyle: field('messageStyle'),
    density: field('density'),
    chatFontSize: field('chatFontSize'),
    accentColor: field('accentColor'),
    optionsPlacement: field('optionsPlacement'),
    expandToolCalls: field('expandToolCalls'),
    showUsage: field('showUsage'),
  };
}

/** A blank custom ACP agent for the "Add agent" button. */
export function newCustomAgent(
  existingIds: Iterable<string>,
  labelFor: (index: number) => string,
): AgentConfig {
  const taken = new Set(existingIds);
  let index = 1;
  while (taken.has(`custom-${index}`)) index++;
  return {
    id: `custom-${index}`,
    label: labelFor(index),
    enabled: false,
    transport: 'acp',
    command: '',
    args: [],
    env: {},
    config: {},
    builtin: false,
  };
}
