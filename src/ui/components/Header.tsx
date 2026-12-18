import type { ConfigOption } from '../../core/types';
import { t } from '../../i18n';
import type { AgentConfig } from '../../settings/settings';
import { AgentBadge } from './AgentBadge';
import { AgentPicker } from './AgentPicker';
import { ConfigOptions } from './ConfigOptions';
import { Icon } from './Icon';
import { dangerousModeOptions } from '../../core/permissionModes';

interface HeaderProps {
  agents: readonly AgentConfig[];
  /** Agents whose command was not found, marked in the selector (ADR-043). */
  unavailable?: ReadonlySet<string>;
  /** Default agent for new tabs, marked in the selector (T16.1). */
  defaultAgentId?: string;
  /** Right-click on an agent of the list makes it the default (T16.1). */
  onSetDefault?: (agentId: string) => void;
  agentId: string;
  configOptions: readonly ConfigOption[];
  busy: boolean;
  onAgentChange: (agentId: string) => void;
  onConfigChange: (id: string, value: string) => void;
  onNewSession: () => void;
  onOpenSettings: () => void;
  /** Shown only when history is enabled. */
  onOpenHistory?: () => void;
  /** False when the options live in the composer instead (ADR-032). */
  showOptions?: boolean;
  /** `/model` or `/mode` asked for an option (ADR-038). */
  openRequest?: { optionId: string; n: number } | null;
}

/** Agent selector, the agent's own options (mode, model…: T2.9) and session actions. */
export function Header(props: HeaderProps) {
  const { agents, agentId, configOptions, busy } = props;
  const dangerous = dangerousModeOptions(configOptions);
  return (
    <header class="agenthub-header">
      <div class="agenthub-header-row">
        <AgentBadge
          agentId={agentId}
          label={agents.find((agent) => agent.id === agentId)?.label ?? agentId}
        />
        <AgentPicker
          agents={agents}
          agentId={agentId}
          busy={busy}
          onAgentChange={props.onAgentChange}
          unavailable={props.unavailable}
          defaultAgentId={props.defaultAgentId}
          onSetDefault={props.onSetDefault}
        />
        <button
          type="button"
          class="clickable-icon agenthub-icon-button"
          aria-label={t('newSession')}
          title={t('newSession')}
          disabled={busy}
          onClick={props.onNewSession}
        >
          <Icon name="square-pen" />
        </button>
        {props.onOpenHistory && (
          <button
            type="button"
            class="clickable-icon agenthub-icon-button"
            aria-label={t('history')}
            title={t('history')}
            onClick={props.onOpenHistory}
          >
            <Icon name="history" />
          </button>
        )}
        <button
          type="button"
          class="clickable-icon agenthub-icon-button"
          aria-label={t('settingsButton')}
          title={t('settingsButton')}
          onClick={props.onOpenSettings}
        >
          <Icon name="settings" />
        </button>
      </div>
      {dangerous.length > 0 && (
        <div class="agenthub-dangerous-mode" role="status">
          <Icon name="shield-alert" />
          <span>
            {t('dangerousModeBadge', {
              mode: dangerous.map((option) => option.currentValue).join(', '),
            })}
          </span>
        </div>
      )}
      {props.showOptions !== false && (
        <ConfigOptions
          options={configOptions}
          busy={busy}
          onChange={props.onConfigChange}
          variant="grid"
          openRequest={props.openRequest}
        />
      )}
    </header>
  );
}
