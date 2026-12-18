import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { legacyInfo } from '../../agents/setupGuides';
import { t } from '../../i18n';
import type { AgentConfig } from '../../settings/settings';
import { AgentBadge } from './AgentBadge';
import { Icon } from './Icon';

export interface AgentTag {
  kind: 'default' | 'legacy' | 'missing';
  text: string;
}

/** Tags shown at the right of an agent in the list: default, legacy, not installed (T15.6, T16.1). */
export function agentTags(
  agent: AgentConfig,
  { isDefault = false, missing = false }: { isDefault?: boolean; missing?: boolean } = {},
): AgentTag[] {
  const tags: AgentTag[] = [];
  if (isDefault) tags.push({ kind: 'default', text: t('agentTagDefault') });
  if (legacyInfo(agent)) tags.push({ kind: 'legacy', text: t('agentTagLegacy') });
  if (missing) tags.push({ kind: 'missing', text: t('agentTagNotInstalled') });
  return tags;
}

export interface AgentPickerProps {
  agents: readonly AgentConfig[];
  agentId: string;
  busy: boolean;
  onAgentChange: (agentId: string) => void;
  /** Agents whose command was not found (ADR-043). */
  unavailable?: ReadonlySet<string>;
  /** Default agent for new tabs (T16.1). */
  defaultAgentId?: string;
  /** Right-click on an agent of the list makes it the default without switching to it. */
  onSetDefault?: (agentId: string) => void;
}

/**
 * The agent selector of the header: a button with the current agent and a list below it. Unlike a
 * native `<select>`, the list can show tags aligned to the right and take right-clicks (T16.1).
 */
export function AgentPicker(props: AgentPickerProps) {
  const { agents, agentId, busy, onSetDefault } = props;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = agents.find((agent) => agent.id === agentId);
  const listId = `agenthub-agents-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  useEffect(() => {
    if (!open) return;
    const doc = root.current?.ownerDocument;
    const onDown = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    doc?.addEventListener('mousedown', onDown);
    const list = root.current;
    (
      list?.querySelector<HTMLElement>('[role="menuitemradio"][aria-checked="true"]') ??
      list?.querySelector<HTMLElement>('[role="menuitemradio"]')
    )?.focus();
    return () => doc?.removeEventListener('mousedown', onDown);
  }, [open]);
  useEffect(() => {
    if (busy) setOpen(false);
  }, [busy]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  const choose = (id: string) => {
    close();
    if (id !== agentId) props.onAgentChange(id);
  };
  const makeDefault = (event: MouseEvent, id: string) => {
    if (!onSetDefault) return;
    event.preventDefault();
    onSetDefault(id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      return close();
    }
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const items = [
      ...(root.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []),
    ];
    const index = items.findIndex((item) => item === item.ownerDocument.activeElement);
    items[(index + step + items.length) % items.length]?.focus();
  };

  return (
    <div ref={root} class="agenthub-agent-picker" onKeyDown={onKeyDown}>
      <button
        ref={trigger}
        type="button"
        class={`dropdown agenthub-agent-select ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={t('agentPickerLabel', { agent: current?.label ?? agentId })}
        disabled={busy}
        onClick={() => setOpen((value) => !value)}
      >
        <span class="agenthub-agent-select-label">{current?.label ?? agentId}</span>
      </button>
      {open && (
        <div id={listId} class="agenthub-agent-menu" role="menu" aria-label={t('agentLabel')}>
          <div class="agenthub-panel-list">
            {agents.map((agent) => {
              const selected = agent.id === agentId;
              const tags = agentTags(agent, {
                isDefault: agent.id === props.defaultAgentId,
                missing: props.unavailable?.has(agent.id) ?? false,
              });
              return (
                <button
                  key={agent.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  aria-label={
                    tags.length
                      ? t('agentTagged', {
                          agent: agent.label,
                          tags: tags.map((tag) => tag.text).join(', '),
                        })
                      : agent.label
                  }
                  class="agenthub-panel-item agenthub-agent-item"
                  onClick={() => choose(agent.id)}
                  onContextMenu={(event) => makeDefault(event, agent.id)}
                >
                  <AgentBadge agentId={agent.id} label={agent.label} />
                  <span class="agenthub-panel-name">{agent.label}</span>
                  <span class="agenthub-agent-tags" aria-hidden="true">
                    {tags.map((tag) => (
                      <span key={tag.kind} class={`agenthub-agent-tag is-${tag.kind}`}>
                        {tag.text}
                      </span>
                    ))}
                  </span>
                  {selected && <Icon name="check" class="agenthub-panel-check" />}
                </button>
              );
            })}
          </div>
          {onSetDefault && <div class="agenthub-agent-menu-hint">{t('agentSelectHint')}</div>}
        </div>
      )}
    </div>
  );
}
