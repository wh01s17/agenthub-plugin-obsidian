import type { LegacyInfo } from '../../agents/setupGuides';
import { t } from '../../i18n';
import { Icon } from './Icon';

export interface LegacyNoticeProps {
  agentLabel: string;
  legacy: LegacyInfo;
  replacementLabel: string;
  /** Missing when the replacement agent is disabled. */
  onSwitch?: () => void;
}

/** Shown when the selected agent was replaced by its vendor (T15.6). */
export function LegacyNotice({
  agentLabel,
  legacy,
  replacementLabel,
  onSwitch,
}: LegacyNoticeProps) {
  return (
    <div class="agenthub-notice is-warning agenthub-setup-notice" role="status">
      <Icon name="alert-triangle" />
      <div class="agenthub-notice-body">
        <div class="agenthub-setup-title">{t('legacyTitle', { agent: agentLabel })}</div>
        <div>{t('legacyBody', { replacement: replacementLabel })}</div>
        <div class="agenthub-setup-actions">
          {onSwitch && (
            <button type="button" class="mod-cta" onClick={onSwitch}>
              {t('legacySwitch', { replacement: replacementLabel })}
            </button>
          )}
          <a
            href={legacy.url}
            target="_blank"
            rel="noopener noreferrer"
            class="agenthub-setup-docs"
          >
            <Icon name="external-link" />
            {t('legacyLink')}
          </a>
        </div>
      </div>
    </div>
  );
}
