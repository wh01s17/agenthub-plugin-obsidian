import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import {
  expandDir,
  guidePlatform,
  installerBinDirs,
  setupGuideFor,
  SETUP_GUIDES,
} from '../../src/agents/setupGuides';
import { AGENT_PRESETS, newCustomAgent } from '../../src/settings/settings';
import { App } from '../../src/ui/App';
import { SetupGuide } from '../../src/ui/components/SetupGuide';
import { makeViewHost } from '../helpers/viewHost';

const antigravity = AGENT_PRESETS.find((a) => a.id === 'antigravity');
if (!antigravity) throw new Error('missing preset');

describe('Antigravity preset (ADR-043)', () => {
  it('is enabled by default and runs the built-in ACP server', () => {
    expect(antigravity).toMatchObject({
      enabled: true,
      command: 'agy',
      args: ['acp'],
      loginCommand: 'agy login',
    });
  });
});

describe('setup guides (ADR-043)', () => {
  it('covers every built-in agent on every platform', () => {
    for (const preset of AGENT_PRESETS) {
      const guide = SETUP_GUIDES[preset.id];
      expect(guide, preset.id).toBeDefined();
      for (const platform of ['windows', 'macos', 'linux'] as const) {
        expect(guide?.install[platform]?.length, `${preset.id} ${platform}`).toBeGreaterThan(0);
      }
    }
  });

  it('builds a guide from a custom agent install command', () => {
    const custom = { ...newCustomAgent([], String), installCommand: 'pipx install my-agent' };
    expect(setupGuideFor(custom)?.install.linux?.[0]?.command).toBe('pipx install my-agent');
    expect(setupGuideFor(newCustomAgent([], String))).toBeUndefined();
  });

  it('maps Node platforms and expands installer folders', () => {
    expect(guidePlatform('win32')).toBe('windows');
    expect(guidePlatform('darwin')).toBe('macos');
    expect(guidePlatform('linux')).toBe('linux');
    expect(expandDir('~/.local/bin', { HOME: '/home/u/' })).toBe('/home/u/.local/bin');
    expect(expandDir('%LOCALAPPDATA%\\agy\\bin', { LOCALAPPDATA: 'C:\\L' })).toBe(
      'C:\\L\\agy\\bin',
    );
    expect(expandDir('%LOCALAPPDATA%\\agy\\bin', {})).toBeNull();
    expect(installerBinDirs('linux', { HOME: '/home/u' })).toEqual(['/home/u/.local/bin']);
    expect(installerBinDirs('win32', { LOCALAPPDATA: 'C:\\L' })).toEqual(['C:\\L\\agy\\bin']);
  });

  it('shows the current platform first and switches to the others', () => {
    render(<SetupGuide agent={antigravity} platform="linux" />);
    expect(screen.getByRole('button', { name: 'Linux (this computer)' })).toHaveProperty(
      'ariaPressed',
      'true',
    );
    expect(screen.getByText(/antigravity\.google\/cli\/install\.sh/)).toBeTruthy();
    expect(screen.getByText('agy login')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Official installation guide/ })).toHaveProperty(
      'href',
      'https://antigravity.google/docs/cli/',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Windows' }));
    expect(screen.getByText(/install\.ps1 \| iex/)).toBeTruthy();
    expect(screen.getByText(/install\.cmd/)).toBeTruthy();
    expect(screen.getByText('%LOCALAPPDATA%\\agy\\bin')).toBeTruthy();
  });

  it('asks for Node.js first for agents that run with npm', () => {
    const codex = AGENT_PRESETS.find((a) => a.id === 'codex-acp');
    if (!codex) throw new Error('missing preset');
    render(<SetupGuide agent={codex} platform="macos" />);
    expect(screen.getByRole('link', { name: 'Download Node.js' })).toBeTruthy();
    expect(screen.getByText('npm i -g @openai/codex')).toBeTruthy();
  });
});

const script = () => 'end_turn' as const;

describe('missing agent in the chat (ADR-043)', () => {
  it('marks missing agents in the selector', async () => {
    const { host, sessions } = makeViewHost(script, {}, undefined, ['agy']);
    const session = sessions.create('claude-acp') ?? null;
    render(<App host={host} session={session} onAgentChange={vi.fn()} onNewSession={vi.fn()} />);
    await screen.findByRole('option', { name: 'Antigravity (not installed)' });
    expect(screen.getByRole('option', { name: 'Claude Code' })).toBeTruthy();
    expect(screen.queryByText(/is not available/)).toBeNull();
  });

  it('warns about the selected agent and offers install steps and a new check', async () => {
    const { host, sessions } = makeViewHost(script, {}, undefined, ['npx']);
    const redetect = vi.spyOn(host, 'redetectAgents');
    const session = sessions.create('claude-acp') ?? null;
    render(<App host={host} session={session} onAgentChange={vi.fn()} onNewSession={vi.fn()} />);

    await screen.findByText('Claude Code is not available');
    fireEvent.click(screen.getByRole('button', { name: 'How to install' }));
    expect(screen.getByRole('link', { name: 'Download Node.js' })).toBeTruthy();
    expect(screen.getByText('claude /login')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Check again' }));
    expect(redetect).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByText('Claude Code is not available')).toBeTruthy());
  });
});
