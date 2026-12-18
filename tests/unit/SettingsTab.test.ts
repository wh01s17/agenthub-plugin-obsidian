import type { App, Plugin } from 'obsidian';
import { __lastMenu, __resetThenCalls, __thenCalls } from '../__mocks__/obsidian';
import { fireEvent } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type AgentHubSettings, defaultSettings } from '../../src/settings/settings';
import { AgentHubSettingTab, type SettingsHost } from '../../src/settings/SettingsTab';

function makeTab() {
  const settings = defaultSettings();
  const detectAgent = vi.fn(() =>
    Promise.resolve({ status: 'available' as const, resolvedCommand: '/bin/npx' }),
  );
  const host: SettingsHost = {
    settings,
    updateSettings: (change: (s: AgentHubSettings) => void) => {
      change(settings);
      return Promise.resolve();
    },
    detectAgent,
    redetectAgents: vi.fn(),
  };
  const tab = new AgentHubSettingTab({} as App, {} as Plugin, host);
  return { tab, detectAgent, settings };
}

describe('AgentHubSettingTab', () => {
  beforeEach(() => __resetThenCalls());

  // Regression: returning a Setting from a promise callback froze Obsidian 1.13 (thenable loop).
  it('shows detection results without ever adopting a Setting as a promise', async () => {
    const { tab, detectAgent } = makeTab();
    tab.display();
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(__thenCalls()).toBe(0);
    expect(detectAgent).toHaveBeenCalledTimes(6); // enabled presets only
    expect(tab.containerEl.textContent).toContain('Available: /bin/npx');
    expect(tab.containerEl.textContent).toContain('Disabled'); // Gemini
  });

  it('explains that Gemini CLI is legacy (T15.6)', () => {
    const { tab } = makeTab();
    tab.display();
    const notes = tab.containerEl.querySelectorAll('.agenthub-settings-legacy');
    expect(notes).toHaveLength(1);
    expect(notes[0]?.textContent).toContain('Gemini CLI is legacy');
    expect(notes[0]?.textContent).toContain('Antigravity');
    expect(notes[0]?.querySelector('a')?.getAttribute('href')).toContain(
      'developers.googleblog.com',
    );
  });

  it('offers install steps under an agent that was not found (ADR-043)', async () => {
    const { tab, detectAgent } = makeTab();
    detectAgent.mockImplementation(((id: string) =>
      Promise.resolve(
        id === 'antigravity'
          ? { status: 'missing', message: 'Install it' }
          : { status: 'available', resolvedCommand: '/bin/npx' },
      )) as never);
    tab.display();
    await new Promise((resolve) => setTimeout(resolve, 20));

    const guides = tab.containerEl.querySelectorAll('details.agenthub-settings-setup');
    expect(guides).toHaveLength(1);
    expect(guides[0]?.querySelector('summary')?.textContent).toBe('How to install');
    expect(guides[0]?.textContent).toContain('agy login');
    expect(__thenCalls()).toBe(0);
  });
});

describe('declarative settings (T6.7)', () => {
  it('exposes searchable groups for Obsidian 1.13+ and hides per-agent detail rows from search', () => {
    const { tab } = makeTab();
    const groups = tab.getSettingDefinitions();
    const headings = groups.map((g) => ('heading' in g ? g.heading : ''));
    expect(headings).toEqual(['Agents', 'Sessions', 'Appearance', 'Environment']);

    const names = groups.flatMap((g) =>
      'items' in g && g.items ? g.items.flatMap((i) => ('name' in i ? [i.name] : [])) : [],
    );
    expect(names).toEqual(
      expect.arrayContaining([
        'Default agent',
        'Claude Code',
        'Working directory',
        'Extra PATH folders',
      ]),
    );
  });

  it('draws the same rows imperatively on older Obsidian (display fallback)', () => {
    const { tab } = makeTab();
    tab.display();
    const text = tab.containerEl.textContent ?? '';
    for (const name of [
      'Agents',
      'Default agent',
      'Claude Code',
      'Sessions',
      'Working directory',
      'Environment',
    ]) {
      expect(text).toContain(name);
    }
  });
});

describe('default agent from the settings (T16.1)', () => {
  function shownTab() {
    const made = makeTab();
    made.tab.display();
    return made;
  }
  const agentRow = (tab: AgentHubSettingTab, label: string) =>
    [...tab.containerEl.children].find((el) => el.firstElementChild?.textContent === label) as
      HTMLElement | undefined;

  it('offers no star buttons: the dropdown and the right-click menu are enough', () => {
    const { tab } = shownTab();
    expect(tab.containerEl.querySelector('[aria-pressed]')).toBeNull();
  });

  it('right-clicking an agent row makes it the default', async () => {
    const { tab, settings } = shownTab();
    const codex = agentRow(tab, 'Codex');
    if (!codex) throw new Error('no row');
    fireEvent.contextMenu(codex);
    const [item] = __lastMenu()?.items ?? [];
    expect(item).toMatchObject({ title: 'Set as default agent', checked: false });
    item?.clickHandler?.();
    await Promise.resolve();
    expect(settings.defaultAgentId).toBe('codex-acp');
  });
});
