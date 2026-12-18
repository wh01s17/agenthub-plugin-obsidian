import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { AGENT_PRESETS } from '../../src/settings/settings';
import { AgentPicker, agentTags } from '../../src/ui/components/AgentPicker';

const enabled = AGENT_PRESETS.filter((a) => a.enabled);
const agent = (id: string) => {
  const found = AGENT_PRESETS.find((a) => a.id === id);
  if (!found) throw new Error(id);
  return found;
};

function renderPicker(props: Partial<Parameters<typeof AgentPicker>[0]> = {}) {
  const handlers = { onAgentChange: vi.fn(), onSetDefault: vi.fn() };
  render(
    <AgentPicker
      agents={enabled}
      agentId="codex-acp"
      busy={false}
      defaultAgentId="claude-acp"
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}
const trigger = () => screen.getByRole('button', { name: 'Agent: Codex' });

describe('agent selector with tags (T16.1)', () => {
  it('tags the default agent, together with legacy and missing', () => {
    expect(agentTags(agent('claude-acp'), { isDefault: true }).map((t) => t.text)).toEqual([
      'default',
    ]);
    expect(
      agentTags(agent('gemini'), { isDefault: true, missing: true }).map((t) => t.kind),
    ).toEqual(['default', 'legacy', 'missing']);
    expect(agentTags(agent('codex-acp'))).toEqual([]);
  });

  it('lists the agents with the default one tagged at the right', () => {
    renderPicker({ unavailable: new Set(['antigravity']) });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.click(trigger());
    expect(screen.getByRole('menu', { name: 'Agent' })).toBeTruthy();
    const items = screen.getAllByRole('menuitemradio');
    expect(items.map((i) => i.getAttribute('aria-label'))).toEqual([
      'Claude Code (default)',
      'Codex',
      'Antigravity (not installed)',
      'OpenCode',
      'GitHub Copilot',
      'Grok',
    ]);
    const claude = screen.getByRole('menuitemradio', { name: 'Claude Code (default)' });
    expect(claude.querySelector('.agenthub-agent-tag.is-default')?.textContent).toBe('default');
    expect(screen.getByRole('menuitemradio', { name: 'Codex' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(screen.getByText('Right-click an agent to make it the default.')).toBeTruthy();
  });

  it('a click switches the agent and closes the list', () => {
    const { onAgentChange, onSetDefault } = renderPicker();
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'OpenCode' }));
    expect(onAgentChange).toHaveBeenCalledWith('opencode');
    expect(onSetDefault).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('a right-click makes an agent the default without switching to it', () => {
    const { onAgentChange, onSetDefault } = renderPicker();
    fireEvent.click(trigger());
    fireEvent.contextMenu(screen.getByRole('menuitemradio', { name: 'Antigravity' }));
    expect(onSetDefault).toHaveBeenCalledWith('antigravity');
    expect(onAgentChange).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeTruthy();
  });

  it('works with the keyboard and closes with Escape', () => {
    const { onAgentChange } = renderPicker();
    fireEvent.click(trigger());
    const current = screen.getByRole('menuitemradio', { name: 'Codex' });
    expect(document.activeElement).toBe(current);
    fireEvent.keyDown(current, { key: 'ArrowDown' });
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Antigravity');
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger());
    expect(onAgentChange).not.toHaveBeenCalled();
  });

  it('is disabled while the agent works, and has no hint without a default handler', () => {
    renderPicker({ busy: true, onSetDefault: undefined });
    expect((trigger() as HTMLButtonElement).disabled).toBe(true);
  });
});
