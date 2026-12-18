import { describe, expect, it } from 'vitest';
import {
  commandName,
  matchAntigravity,
  migrateCustomAntigravity,
  portableAgyCommand,
  splitCommandLine,
} from '../../src/agents/antigravityMigration';
import { AgentRegistry } from '../../src/agents/AgentRegistry';
import { SessionManager } from '../../src/core/SessionManager';
import { ProcessRegistry } from '../../src/process/ProcessRunner';
import {
  AGENT_PRESETS,
  type AgentConfig,
  defaultSettings,
  migrate,
  newCustomAgent,
} from '../../src/settings/settings';
import { hostServices, StubAdapter } from '../helpers/stubAgent';

const preset = AGENT_PRESETS.find((a) => a.id === 'antigravity');
if (!preset) throw new Error('missing preset');

const custom = (
  n: number,
  command: string,
  args: string[] = [],
  extra: Partial<AgentConfig> = {},
) => ({
  ...newCustomAgent([], () => `Custom ${n}`),
  id: `custom-${n}`,
  label: `My Antigravity ${n}`,
  enabled: true,
  command,
  args,
  ...extra,
});

describe('command parsing on every OS (ADR-045)', () => {
  it('names commands from POSIX and Windows paths', () => {
    expect(commandName('/home/u/.local/bin/agy')).toBe('agy');
    expect(commandName('C:\\Users\\u\\AppData\\Local\\agy\\bin\\AGY.EXE')).toBe('agy');
    expect(commandName('C:/tools/agy.cmd')).toBe('agy');
    expect(commandName('npx.cmd')).toBe('npx');
  });

  it('splits command lines with quotes', () => {
    expect(splitCommandLine('"C:\\Program Files\\agy\\agy.exe" acp --sandbox')).toEqual([
      'C:\\Program Files\\agy\\agy.exe',
      'acp',
      '--sandbox',
    ]);
    expect(splitCommandLine("bash -lc 'agy acp'")).toEqual(['bash', '-lc', 'agy acp']);
    expect(splitCommandLine('  agy   acp ')).toEqual(['agy', 'acp']);
  });

  it('keeps only unusual absolute paths, so synced settings work on any device', () => {
    expect(portableAgyCommand('agy')).toBe('agy');
    expect(portableAgyCommand('agy.exe')).toBe('agy');
    expect(portableAgyCommand('/home/u/.local/bin/agy')).toBe('agy');
    expect(portableAgyCommand('/Users/u/.local/bin/agy')).toBe('agy');
    expect(portableAgyCommand('C:\\Users\\u\\AppData\\Local\\agy\\bin\\agy.exe')).toBe('agy');
    expect(portableAgyCommand('%LOCALAPPDATA%\\agy\\bin\\agy.exe')).toBe('agy');
    expect(portableAgyCommand('~/.local/bin/agy')).toBe('agy');
    expect(portableAgyCommand('$HOME/.local/bin/agy')).toBe('agy');
    expect(portableAgyCommand('/opt/homebrew/bin/agy')).toBe('agy');
    expect(portableAgyCommand('/usr/local/bin/agy')).toBe('agy');
    expect(portableAgyCommand('/home/linuxbrew/.linuxbrew/bin/agy')).toBe('agy');
    expect(portableAgyCommand('/opt/agy/agy')).toBe('/opt/agy/agy');
    expect(portableAgyCommand('D:\\Tools\\agy.exe')).toBe('D:\\Tools\\agy.exe');
  });
});

describe('matchAntigravity (ADR-045)', () => {
  it.each([
    ['agy', ['acp'], 'agy', []],
    ['/home/u/.local/bin/agy', ['acp', '--sandbox'], 'agy', ['--sandbox']],
    ['C:\\Users\\u\\AppData\\Local\\agy\\bin\\agy.exe', ['acp'], 'agy', []],
    ['D:\\Tools\\AGY.EXE', ['acp'], 'D:\\Tools\\AGY.EXE', []],
    ['C:\\Program Files\\agy\\agy.exe', ['acp'], 'C:\\Program Files\\agy\\agy.exe', []],
    ['agy acp --add-dir notes', [], 'agy', ['--add-dir', 'notes']],
    ['"D:\\My Tools\\agy.exe" acp', [], 'D:\\My Tools\\agy.exe', []],
    ['agy', ['--sandbox', 'acp'], 'agy', ['--sandbox']],
  ])('runs agy directly: %s %j', (command, args, expected, extra) => {
    expect(matchAntigravity(command, args)).toEqual({
      command: expected,
      extraArgs: extra,
      via: 'direct',
    });
  });

  it.each([
    ['npx', ['-y', 'agy-agent-acp@1.1.7']],
    ['npx.cmd', ['--yes', 'google-antigravity-acp']],
    ['C:\\Program Files\\nodejs\\npx.cmd', ['-y', 'agy-agent-acp']],
    ['pnpm', ['dlx', 'google-antigravity-acp']],
    ['bunx', ['agy-agent-acp']],
    ['uvx', ['agy-acp']],
    ['pipx', ['run', 'agy-acp']],
    ['agy-agent-acp', []],
    ['/usr/local/bin/google-antigravity-acp', []],
  ])('replaces community adapters: %s %j', (command, args) => {
    expect(matchAntigravity(command, args)).toEqual({
      command: 'agy',
      extraArgs: [],
      via: 'adapter',
    });
  });

  it.each([
    ['cmd', ['/c', 'agy', 'acp']],
    ['cmd.exe', ['/C', 'agy acp']],
    ['bash', ['-lc', 'agy acp']],
    ['/bin/zsh', ['-c', 'agy acp']],
    ['pwsh', ['-NoProfile', '-Command', 'agy', 'acp']],
    ['powershell.exe', ['-c', 'agy acp']],
    ['sh -c "agy acp"', []],
  ])('unwraps shells: %s %j', (command, args) => {
    expect(matchAntigravity(command, args)?.command).toBe('agy');
  });

  it.each([
    ['wsl', ['agy', 'acp']],
    ['wsl.exe', ['-e', 'agy', 'acp']],
    ['agy', []],
    ['gemini', ['--acp']],
    ['npx', ['-y', '@agentclientprotocol/claude-agent-acp']],
    ['opencode', ['acp']],
    ['', []],
  ])('leaves other commands alone: %s %j', (command, args) => {
    expect(matchAntigravity(command, args)).toBeNull();
  });
});

describe('migrateCustomAntigravity (ADR-045)', () => {
  const state = (
    agents: AgentConfig[],
    extra: Partial<Parameters<typeof migrateCustomAntigravity>[0]> = {},
  ) => ({
    agents,
    defaultAgentId: 'claude-acp',
    knownConfigOptions: {} as Record<string, unknown[]>,
    agentAliases: {} as Record<string, string>,
    ...extra,
  });
  const others = defaultSettings().agents.filter((a) => a.id !== 'antigravity');

  it('merges a custom agent into the built-in one, in its place', () => {
    const mine = custom(1, '/home/u/.local/bin/agy', ['acp', '--sandbox'], {
      env: { AGY_ADC_AUTH: 'true' },
      config: { mode: 'plan' },
    });
    const builtin = { ...preset, enabled: false };
    const before = [others[0] as AgentConfig, mine, others[1] as AgentConfig, builtin];
    const result = migrateCustomAntigravity(
      state(before, {
        defaultAgentId: 'custom-1',
        knownConfigOptions: { 'custom-1': [{ id: 'mode' }] },
      }),
      preset,
    );
    expect(result.agents.map((a) => a.id)).toEqual([others[0]?.id, 'antigravity', others[1]?.id]);
    expect(result.agents[1]).toMatchObject({
      id: 'antigravity',
      label: 'Antigravity',
      builtin: true,
      enabled: true,
      command: 'agy',
      args: ['acp', '--sandbox'],
      env: { AGY_ADC_AUTH: 'true' },
      config: { mode: 'plan' },
    });
    expect(result.defaultAgentId).toBe('antigravity');
    expect(result.knownConfigOptions).toEqual({ antigravity: [{ id: 'mode' }] });
    expect(result.agentAliases).toEqual({ 'custom-1': 'antigravity' });
  });

  it('keeps a built-in agent the user already changed and only takes over the ids', () => {
    const builtin = { ...preset, command: '/opt/agy/agy' };
    const result = migrateCustomAntigravity(
      state([builtin, custom(2, 'npx', ['-y', 'agy-agent-acp'], { enabled: false })]),
      preset,
    );
    expect(result.agents).toEqual([builtin]);
    expect(result.agentAliases).toEqual({ 'custom-2': 'antigravity' });
  });

  it('prefers the enabled custom agent and removes every copy', () => {
    const result = migrateCustomAntigravity(
      state([
        custom(1, 'uvx', ['agy-acp'], { enabled: false }),
        custom(2, 'agy', ['acp', '--add-dir', 'x']),
        { ...preset },
      ]),
      preset,
    );
    expect(result.agents).toHaveLength(1);
    expect(result.agents[0]?.args).toEqual(['acp', '--add-dir', 'x']);
    expect(Object.keys(result.agentAliases)).toEqual(['custom-1', 'custom-2']);
  });

  it('changes nothing without custom Antigravity agents, and is idempotent', () => {
    const plain = state(defaultSettings().agents);
    expect(migrateCustomAntigravity(plain, preset)).toBe(plain);
    const once = migrateCustomAntigravity(
      state([custom(1, 'agy', ['acp']), { ...preset }]),
      preset,
    );
    expect(migrateCustomAntigravity(once, preset)).toBe(once);
  });
});

describe('upgrading settings saved before the built-in preset (ADR-045)', () => {
  it('turns a 0.9.0 custom Antigravity agent into the built-in one', () => {
    const saved = AGENT_PRESETS.filter((a) => a.id !== 'antigravity');
    const settings = migrate({
      ...defaultSettings(),
      agents: [...saved, custom(1, 'C:\\Users\\u\\AppData\\Local\\agy\\bin\\agy.exe', ['acp'])],
      defaultAgentId: 'custom-1',
    });
    const antigravity = settings.agents.filter((a) => a.id === 'antigravity');
    expect(antigravity).toHaveLength(1);
    expect(antigravity[0]).toMatchObject({ command: 'agy', args: ['acp'], enabled: true });
    expect(settings.agents.some((a) => a.id === 'custom-1')).toBe(false);
    expect(settings.defaultAgentId).toBe('antigravity');
    expect(settings.agentAliases).toEqual({ 'custom-1': 'antigravity' });
    expect(settings.agents.at(-1)?.id).toBe('gemini');
  });

  it('keeps aliases across loads and ignores invalid ones', () => {
    expect(
      migrate({ ...defaultSettings(), agentAliases: { 'custom-1': 'antigravity' } }).agentAliases,
    ).toEqual({
      'custom-1': 'antigravity',
    });
    expect(migrate({ ...defaultSettings(), agentAliases: 'nope' }).agentAliases).toEqual({});
  });
});

describe('saved sessions of merged agents (ADR-045)', () => {
  const registry = () => {
    const agents = new AgentRegistry({
      resolveCommand: () => Promise.resolve(null),
      processes: new ProcessRegistry(),
      hints: { install: String, login: String, unsupported: String, noCommand: () => '' },
    });
    agents.setAgents(defaultSettings().agents, { 'custom-1': 'antigravity' });
    return agents;
  };

  it('resolves an old id to the agent it was merged into, unless that id exists again', () => {
    const agents = registry();
    expect(agents.config('custom-1')?.id).toBe('antigravity');
    expect(agents.get('custom-1')).toBe(agents.get('antigravity'));
    agents.setAgents(
      [...defaultSettings().agents, { ...newCustomAgent([], String), command: 'x' }],
      { 'custom-1': 'antigravity' },
    );
    expect(agents.config('custom-1')?.id).toBe('custom-1');
  });

  it('reopens a stored session with the merged agent', () => {
    const agents = registry();
    const adapter = new StubAdapter(() => 'end_turn', 'antigravity', 'Antigravity');
    const sessions = new SessionManager({
      getAdapter: (id) => (agents.config(id)?.id === 'antigravity' ? adapter : undefined),
      host: hostServices,
      sessionOptions: () => ({ cwd: '/vault' }),
      resolveAgentId: (id) => agents.resolveId(id),
    });
    const session = sessions.restore({
      localId: 's1',
      agentId: 'custom-1',
      title: 'Old',
      items: [],
    });
    expect(session?.getState().agentId).toBe('antigravity');
  });
});
