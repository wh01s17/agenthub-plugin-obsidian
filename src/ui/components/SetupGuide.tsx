import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import {
  GUIDE_PLATFORMS,
  NODE_DOWNLOAD_URL,
  setupGuideFor,
  type GuidePlatform,
  type GuideShell,
  type InstallCommand,
} from '../../agents/setupGuides';
import { t, type MessageKey } from '../../i18n';
import type { AgentConfig } from '../../settings/settings';
import { Icon } from './Icon';

const PLATFORM_NAMES: Record<GuidePlatform, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};

const SHELL_LABELS: Record<GuideShell, MessageKey> = {
  terminal: 'setupShellTerminal',
  powershell: 'setupShellPowershell',
  cmd: 'setupShellCmd',
};

/** Renders `backticked` parts of a translated text as code. */
export function withCode(text: string): ComponentChildren {
  return text.split('`').map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));
}

function CommandLine({ command, shell }: InstallCommand) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(command).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div class="agenthub-setup-command">
      <span class="agenthub-setup-shell">{t(SHELL_LABELS[shell])}</span>
      <code>{command}</code>
      <button
        type="button"
        class="clickable-icon agenthub-icon-button"
        aria-label={copied ? t('setupCopied') : t('setupCopy')}
        title={copied ? t('setupCopied') : t('setupCopy')}
        onClick={copy}
      >
        <Icon name={copied ? 'check' : 'copy'} />
      </button>
    </div>
  );
}

export interface SetupGuideProps {
  agent: AgentConfig;
  /** The platform shown first: the one Obsidian runs on. */
  platform: GuidePlatform;
}

/** Step-by-step install instructions for an agent whose command was not found (ADR-043). */
export function SetupGuide({ agent, platform }: SetupGuideProps) {
  const [selected, setSelected] = useState<GuidePlatform>(platform);
  const guide = setupGuideFor(agent);
  const install = guide?.install[selected] ?? [];
  const loginShell: GuideShell = selected === 'windows' ? 'powershell' : 'terminal';
  const binDirs = guide?.binDirs?.[selected] ?? [];
  return (
    <div class="agenthub-setup-guide">
      {guide && (
        <div class="agenthub-setup-platforms" role="group" aria-label={t('setupPlatformsLabel')}>
          {GUIDE_PLATFORMS.map((option) => (
            <button
              key={option}
              type="button"
              class={
                option === selected
                  ? 'agenthub-setup-platform is-active'
                  : 'agenthub-setup-platform'
              }
              aria-pressed={option === selected}
              onClick={() => setSelected(option)}
            >
              {option === platform
                ? t('setupThisComputer', { platform: PLATFORM_NAMES[option] })
                : PLATFORM_NAMES[option]}
            </button>
          ))}
        </div>
      )}
      <ol class="agenthub-setup-steps">
        {guide?.needsNode && (
          <li>
            {withCode(t('setupStepNode'))}{' '}
            <a href={NODE_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">
              {t('setupNodeLink')}
            </a>
          </li>
        )}
        {install.length > 0 && (
          <li>
            {t('setupStepInstall')}
            {install.map((command, i) => (
              <div key={command.command}>
                {i > 0 && <div class="agenthub-setup-alt">{t('setupStepInstallAlt')}</div>}
                <CommandLine {...command} />
              </div>
            ))}
          </li>
        )}
        {agent.loginCommand && (
          <li>
            {t('setupStepLogin')}
            <CommandLine command={agent.loginCommand} shell={loginShell} />
          </li>
        )}
        <li>{t('setupStepRestart')}</li>
      </ol>
      <p class="agenthub-setup-tip">
        {withCode(t('setupPathTip', { command: agent.command }))}
        {binDirs.length > 0 && (
          <>
            {' '}
            {withCode(t('setupBinDirs', { dirs: binDirs.map((dir) => `\`${dir}\``).join(', ') }))}
          </>
        )}
      </p>
      {guide?.docsUrl && (
        <a
          class="agenthub-setup-docs"
          href={guide.docsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="external-link" />
          {t('setupDocs')}
        </a>
      )}
    </div>
  );
}

export interface AgentSetupNoticeProps extends SetupGuideProps {
  onRedetect: () => void;
}

/** Warning shown in the chat when the selected agent's command is missing. */
export function AgentSetupNotice({ agent, platform, onRedetect }: AgentSetupNoticeProps) {
  const [open, setOpen] = useState(false);
  return (
    <div class="agenthub-notice is-warning agenthub-setup-notice" role="status">
      <Icon name="alert-triangle" />
      <div class="agenthub-notice-body">
        <div class="agenthub-setup-title">{t('setupMissingTitle', { agent: agent.label })}</div>
        <div>{withCode(t('setupMissingBody', { command: agent.command }))}</div>
        <div class="agenthub-setup-actions">
          <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? t('setupHideGuide') : t('setupShowGuide')}
          </button>
          <button type="button" onClick={onRedetect}>
            {t('setupRedetect')}
          </button>
        </div>
        {open && <SetupGuide agent={agent} platform={platform} />}
      </div>
    </div>
  );
}
