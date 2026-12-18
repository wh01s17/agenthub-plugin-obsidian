import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { AgentBadge } from '../../src/ui/components/AgentBadge';

describe('AgentBadge (ADR-028)', () => {
  it('shows the Claude logo in its original color', () => {
    const { container } = render(<AgentBadge agentId="claude-acp" label="Claude Code" />);
    expect(container.querySelector('svg.agenthub-agent-logo')).not.toBeNull();
    expect(container.querySelector('path')?.getAttribute('fill')).toBe('#D97757');
    expect(container.textContent).toBe('');
  });

  it('gives each logo instance its own gradient ids', () => {
    const { container } = render(
      <div>
        <AgentBadge agentId="codex-acp" label="Codex" />
        <AgentBadge agentId="codex-acp" label="Codex" />
      </div>,
    );
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    expect(new Set(ids).size).toBe(ids.length);
    for (const el of container.querySelectorAll('[fill^="url(#"]')) {
      const target = /url\(#(.+)\)/.exec(el.getAttribute('fill') ?? '')?.[1];
      expect(ids).toContain(target);
    }
  });

  it('resolves the Antigravity mask and filters to ids of the same instance', () => {
    const { container } = render(
      <div>
        <AgentBadge agentId="antigravity" label="Antigravity" />
        <AgentBadge agentId="antigravity" label="Antigravity" />
      </div>,
    );
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    const refs = [...container.querySelectorAll('[mask], [filter]')].map(
      (el) => /url\(#(.+)\)/.exec(el.getAttribute('mask') ?? el.getAttribute('filter') ?? '')?.[1],
    );
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(ids).toContain(ref);
  });

  it('draws the monochrome Copilot and Grok logos with the theme color', () => {
    const agents: [string, string][] = [
      ['copilot', 'GitHub Copilot'],
      ['grok', 'Grok'],
    ];
    for (const [agentId, label] of agents) {
      const { container, unmount } = render(<AgentBadge agentId={agentId} label={label} />);
      const svg = container.querySelector('svg.agenthub-agent-logo');
      expect(svg?.getAttribute('fill')).toBe('currentColor');
      expect(svg?.getAttribute('fill-rule')).toBe('evenodd');
      unmount();
    }
  });

  it('keeps the colored monogram for custom agents', () => {
    const { container } = render(<AgentBadge agentId="custom-1" label="My agent" />);
    expect(container.querySelector('svg')).toBeNull();
    expect(container.textContent).toBe('MA');
  });
});
