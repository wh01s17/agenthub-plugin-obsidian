import { describe, expect, it } from 'vitest';
import {
  AGENT_PRESETS,
  defaultSettings,
  insertAgent,
  migrate,
  newCustomAgent,
  renderInstructions,
} from '../../src/settings/settings';
import {
  describeDetection,
  tildePath,
  formatPairs,
  parsePairs,
  toLines,
} from '../../src/settings/SettingsTab';

describe('migrate', () => {
  it('returns defaults for empty or invalid data', () => {
    expect(migrate(undefined)).toEqual(defaultSettings());
    expect(migrate('garbage')).toEqual(defaultSettings());
  });

  it('keeps valid fields and resets only the invalid ones', () => {
    const settings = migrate({ ...defaultSettings(), sendWith: 'mod-enter', showThoughts: 'yes' });
    expect(settings.sendWith).toBe('mod-enter');
    expect(settings.showThoughts).toBe(false);
  });

  it('adds history defaults when migrating settings from before T4.1', () => {
    const { historyEnabled: _enabled, maxSessions: _max, ...old } = defaultSettings();
    expect(migrate(old)).toMatchObject({ historyEnabled: true, maxSessions: 200 });
  });

  it('preserves disabled history and rejects invalid retention values', () => {
    expect(migrate({ historyEnabled: false, maxSessions: 10 })).toMatchObject({
      historyEnabled: false,
      maxSessions: 10,
    });
    for (const maxSessions of [0, -1, 1.5, '200', Infinity, 10001]) {
      expect(migrate({ maxSessions }).maxSessions).toBe(200);
    }
  });

  it('drops invalid agents and adds presets from newer versions as disabled', () => {
    const custom = newCustomAgent([], (n) => `Custom ${n}`);
    const settings = migrate({
      ...defaultSettings(),
      agents: [AGENT_PRESETS[0], { id: 'broken' }, { ...custom, command: 'my-agent' }],
    });
    expect(settings.agents.map((a) => a.id)).toEqual([
      'claude-acp',
      'custom-1',
      'codex-acp',
      'antigravity',
      'opencode',
      'copilot',
      'grok',
      'gemini',
    ]);
    expect(settings.agents.find((a) => a.id === 'codex-acp')?.enabled).toBe(false);
    // Antigravity is on by default for existing installs too (ADR-043).
    expect(settings.agents.find((a) => a.id === 'antigravity')?.enabled).toBe(true);
  });

  it('moves Gemini CLI (legacy) after the other agents, keeping their order (T15.6)', () => {
    const presets = defaultSettings().agents;
    const gemini = presets.find((a) => a.id === 'gemini');
    const custom = { ...newCustomAgent([], String), command: 'my-agent' };
    const others = presets.filter((a) => a.id !== 'gemini');
    const saved = [others[0], gemini, ...others.slice(1), custom];
    const ids = migrate({ agents: saved }).agents.map((a) => a.id);
    expect(ids.at(-1)).toBe('gemini');
    expect(ids.slice(0, -1)).toEqual([...others.map((a) => a.id), 'custom-1']);
    expect(defaultSettings().agents.at(-1)?.id).toBe('gemini');
  });

  it('adds new custom agents before the legacy ones', () => {
    const agents = defaultSettings().agents;
    insertAgent(agents, newCustomAgent([], String));
    expect(agents.map((a) => a.id).slice(-2)).toEqual(['custom-1', 'gemini']);
    const noLegacy = agents.filter((a) => a.id !== 'gemini');
    insertAgent(noLegacy, newCustomAgent(['custom-1'], String));
    expect(noLegacy.at(-1)?.id).toBe('custom-2');
  });

  it('keeps Antigravity off once the user turned it off', () => {
    const agents = defaultSettings().agents.map((a) =>
      a.id === 'antigravity' ? { ...a, enabled: false } : a,
    );
    expect(migrate({ agents }).agents.find((a) => a.id === 'antigravity')?.enabled).toBe(false);
  });

  it('moves built-in agents pinned to an older adapter to the current pin', () => {
    const codex = AGENT_PRESETS.find((p) => p.id === 'codex-acp');
    if (!codex) throw new Error('missing preset');
    const old = { ...codex, enabled: true, args: ['-y', '@agentclientprotocol/codex-acp@2.1.1'] };
    const custom = { ...codex, args: ['-y', '@agentclientprotocol/codex-acp@2.1.1', '--x'] };
    const local = { ...codex, command: 'codex-acp', args: [] };
    const [upgraded] = migrate({ agents: [old] }).agents;
    expect(upgraded?.args).toEqual(codex.args);
    expect(upgraded?.enabled).toBe(true);
    expect(migrate({ agents: [custom] }).agents[0]?.args).toEqual(custom.args);
    expect(migrate({ agents: [local] }).agents[0]?.args).toEqual([]);
    const forked = { ...old, args: ['-y', '@someone/codex-acp@2.1.1'] };
    expect(migrate({ agents: [forked] }).agents[0]?.args).toEqual(forked.args);
  });

  it('repairs a default agent that no longer exists', () => {
    const settings = migrate({ ...defaultSettings(), defaultAgentId: 'gone' });
    expect(settings.defaultAgentId).toBe('claude-acp');
  });

  it('ships Gemini disabled and pins adapter versions', () => {
    const presets = Object.fromEntries(AGENT_PRESETS.map((p) => [p.id, p]));
    expect(presets.gemini?.enabled).toBe(false);
    expect(presets['claude-acp']?.args.join(' ')).toMatch(/claude-agent-acp@\d+\.\d+\.\d+$/);
    expect(presets['codex-acp']?.args.join(' ')).toMatch(/codex-acp@\d+\.\d+\.\d+$/);
  });
});

describe('newCustomAgent', () => {
  it('picks the next free id', () => {
    const agent = newCustomAgent(['custom-1', 'custom-2'], (n) => `Agente ${n}`);
    expect(agent).toMatchObject({
      id: 'custom-3',
      label: 'Agente 3',
      enabled: false,
      builtin: false,
    });
  });
});

describe('renderInstructions', () => {
  it('replaces the config folder placeholder', () => {
    expect(renderInstructions('No toques {{configDir}}/', { configDir: '.obs' })).toBe(
      'No toques .obs/',
    );
  });
});

describe('settings tab helpers', () => {
  it('parses lines and KEY=value pairs', () => {
    expect(toLines(' a \n\n b ')).toEqual(['a', 'b']);
    expect(parsePairs('A=1\nB = x=y\nnope\n=bad')).toEqual({ A: '1', B: 'x=y' });
    expect(formatPairs({ A: '1', B: '2' })).toBe('A=1\nB=2');
  });

  it('shortens paths in the home folder with a tilde', () => {
    expect(tildePath('/home/me/.local/bin/npx', '/home/me')).toBe('~/.local/bin/npx');
    expect(tildePath('/home/me', '/home/me/')).toBe('~');
    expect(tildePath('/home/meow/bin', '/home/me')).toBe('/home/meow/bin');
    expect(tildePath('C:\\Users\\me\\npx.cmd', 'C:\\Users\\me')).toBe('~\\npx.cmd');
    expect(tildePath('/usr/bin/x', undefined)).toBe('/usr/bin/x');
  });

  it('describes detection results', () => {
    expect(describeDetection({ status: 'available', resolvedCommand: '/bin/x' })).toBe(
      'Available: /bin/x',
    );
    expect(describeDetection({ status: 'missing', message: 'Install it' })).toBe(
      'Not found. Install it',
    );
  });
});

describe('working directory modes (T3.7)', () => {
  it('accepts the active-note-folder mode and rejects unknown ones', () => {
    expect(migrate({ ...defaultSettings(), cwdMode: 'active-note-folder' }).cwdMode).toBe(
      'active-note-folder',
    );
    expect(migrate({ ...defaultSettings(), cwdMode: 'elsewhere' }).cwdMode).toBe('vault');
  });
});
