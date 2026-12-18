import {
  type Editor,
  type MarkdownFileInfo,
  Notice,
  normalizePath,
  Plugin,
  type WorkspaceLeaf,
} from 'obsidian';
import { AgentRegistry } from './agents/AgentRegistry';
import { installerBinDirs } from './agents/setupGuides';
import { AGENTHUB_ICON, VIEW_TYPE_AGENTHUB } from './constants';
import type { DetectionResult, SessionOptions } from './core/AgentAdapter';
import type { SelectionRef } from './core/PromptBuilder';
import {
  antigravityLimits,
  codexLimits,
  isAntigravityCommand,
  isCodexCommand,
  LimitsCache,
} from './core/limits';
import type { RateLimits, SessionViewState } from './core/types';
import { SessionManager } from './core/SessionManager';
import { EditConflictWatcher } from './core/EditConflicts';
import { createNoteContext } from './host/NoteContext';
import { createObsidianHost, vaultBasePath } from './host/ObsidianHost';
import { openPluginSettings } from './host/openSettings';
import { t } from './i18n';
import { CommandResolver, type ResolvedCommand } from './process/BinaryResolver';
import { readCodexRateLimits } from './process/codexLimits';
import { readCommandJson } from './process/commandJson';
import { ProcessRegistry } from './process/ProcessRunner';
import { LoginShellEnv } from './process/ShellEnv';
import {
  type AgentHubSettings,
  defaultSettings,
  migrate,
  renderInstructions,
} from './settings/settings';
import { AgentHubSettingTab, type SettingsHost } from './settings/SettingsTab';
import { AgentHubView } from './ui/AgentHubView';
import type { ViewHost } from './ui/ViewHost';
import { exportFileName, sessionToMarkdown } from './storage/exportToNote';
import { SessionStore } from './storage/SessionStore';
import { noticeText } from './ui/components/NoticeItem';
import { initialSessionConfig } from './core/permissionModes';
import { PromptHistory } from './core/PromptHistory';
import { confirmDangerousMode } from './ui/DangerousModeDialog';

export default class AgentHubPlugin extends Plugin implements SettingsHost, ViewHost {
  override settings: AgentHubSettings = defaultSettings();
  private sessionStore?: SessionStore;

  /** Saved sessions stay browsable even when saving new ones is disabled (README). */
  get history(): SessionStore | undefined {
    return this.sessionStore;
  }
  readonly processes = new ProcessRegistry();
  readonly agents = new AgentRegistry({
    resolveCommand: (command) => this.resolveCommand(command),
    processes: this.processes,
    hints: {
      install: (command) => t('hintInstall', { command }),
      login: (command) => t('hintLogin', { command }),
      unsupported: (transport) => t('hintUnsupported', { transport }),
      noCommand: () => t('hintNoCommand'),
    },
  });
  readonly sessions = new SessionManager({
    getAdapter: (agentId) => this.agents.get(agentId),
    host: createObsidianHost({
      app: this.app,
      env: () => Promise.resolve(process.env),
      debug: () => this.settings.debugPanel,
    }),
    sessionOptions: (agentId) => this.sessionOptions(agentId),
    confirmDangerousMode: (request, signal) =>
      confirmDangerousMode(
        this.app.workspace.containerEl.ownerDocument,
        request,
        this.agents.config(request.agentId)?.label ?? request.agentId,
        signal,
      ),
    onCreate: (session) => {
      this.sessionStore?.track(session);
      this.editConflicts.track(session);
    },
    maxWorking: () => this.settings.maxWorkingAgents,
    readLimits: (agentId) => this.readLimits(agentId),
    resolveAgentId: (agentId) => this.agents.resolveId(agentId),
    knownConfigOptions: (agentId) => this.settings.knownConfigOptions[agentId],
    // The options chosen in the view become the agent's initial values (unrestricted modes are
    // still confirmed at every start, ADR-030).
    rememberConfigChoice: (agentId, id, value) => {
      if (this.agents.config(agentId)?.config[id] === value) return;
      this.run(
        this.updateSettings((s) => {
          const agent = s.agents.find((a) => a.id === agentId);
          if (agent) agent.config = { ...agent.config, [id]: value };
        }),
      );
    },
    rememberConfigOptions: (agentId, options) => {
      if (JSON.stringify(this.settings.knownConfigOptions[agentId]) === JSON.stringify(options))
        return;
      this.run(
        this.updateSettings((s) => {
          s.knownConfigOptions[agentId] = options;
        }),
      );
    },
  });
  readonly notes = createNoteContext(this.app);
  /** Two tabs or panes editing the same file (ADR-034). */
  private readonly editConflicts = new EditConflictWatcher(
    ({ path, session, others }) => {
      const title = (state: SessionViewState) =>
        state.title || (this.agents.config(state.agentId)?.label ?? state.agentId);
      new Notice(
        t('editConflictNotice', {
          tab: title(session),
          path: this.notes.displayPath(path),
          other: others.map(title).join(', '),
        }),
        10_000,
      );
    },
    () => this.settings.warnEditConflicts,
  );
  readonly prompts = new PromptHistory();
  private readonly loginShell = new LoginShellEnv({ shell: process.env.SHELL });
  /** Codex's account limits, shared by its sessions for a minute (ADR-040). */
  private readonly codexLimits = new LimitsCache(async () => {
    const codex = await this.resolveCommand('codex');
    if (!codex) return null;
    const result = await readCodexRateLimits({
      command: codex.path,
      env: codex.env,
      cwd: this.workingDirectory(),
      registry: this.processes,
    });
    return codexLimits(result);
  });
  /** Antigravity's account quota via `agy usage --json` (ADR-044), shared for a minute. */
  private readonly antigravityLimits = new Map<string, LimitsCache>();

  override async onload(): Promise<void> {
    this.settings = migrate(await this.loadData());
    this.agents.setAgents(this.settings.agents, this.settings.agentAliases);
    this.sessionStore = new SessionStore(this.app.vault.adapter, {
      directory: `${this.app.vault.configDir}/plugins/${this.manifest.id}/sessions`,
      settings: () => ({
        enabled: this.settings.historyEnabled,
        maxSessions: this.settings.maxSessions,
      }),
      onError: (error) => {
        console.error('[AgentHub] Session storage', error);
        new Notice(t('historySaveError'));
      },
    });

    this.registerView(VIEW_TYPE_AGENTHUB, (leaf) => new AgentHubView(leaf, this));
    this.addSettingTab(new AgentHubSettingTab(this.app, this, this));

    this.addRibbonIcon(AGENTHUB_ICON, t('openView'), () => this.run(this.activateView()));
    this.addCommand({
      id: 'open-view',
      name: t('openView'),
      callback: () => this.run(this.activateView()),
    });
    this.addCommand({
      id: 'open-new-view',
      name: t('cmdOpenNewView'),
      callback: () => this.run(this.openNewView()),
    });
    // Free idle agent processes (T4.5); the conversation resumes on the next message.
    this.registerInterval(
      window.setInterval(() => {
        const minutes = this.settings.idleTimeoutMin;
        if (minutes > 0) this.run(this.sessions.reapIdle(minutes * 60_000));
      }, 60_000),
    );
    this.addCommand({
      id: 'send-selection',
      name: t('cmdSendSelection'),
      editorCheckCallback: (checking, editor, info) => {
        const selection = selectionFrom(editor, info);
        if (!selection) return false;
        if (!checking) this.run(this.withView((view) => view.attachSelection(selection)));
        return true;
      },
    });
    this.addCommand({
      id: 'ask-about-note',
      name: t('cmdAskAboutNote'),
      callback: () => this.run(this.withView((view) => view.focusComposer())),
    });
    this.addCommand({
      id: 'new-session',
      name: t('cmdNewSession'),
      callback: () => this.run(this.withView((view) => view.startNewSession())),
    });
    this.addCommand({
      id: 'export-session',
      name: t('cmdExportSession'),
      callback: () => this.run(this.activateView().then((view) => view?.exportSession())),
    });
    this.addCommand({
      id: 'stop-turn',
      name: t('cmdStop'),
      callback: () => this.run(this.withView((view) => view.stop())),
    });
    // Tabs (ADR-033): no default hotkeys, like the other commands.
    this.addCommand({
      id: 'new-tab',
      name: t('cmdNewTab'),
      callback: () => this.run(this.withView((view) => view.newTab())),
    });
    this.addCommand({
      id: 'close-tab',
      name: t('cmdCloseTab'),
      callback: () => this.run(this.withView((view) => view.closeTab())),
    });
    this.addCommand({
      id: 'next-tab',
      name: t('cmdNextTab'),
      callback: () => this.run(this.withView((view) => view.cycleTab(1))),
    });
    this.addCommand({
      id: 'previous-tab',
      name: t('cmdPreviousTab'),
      callback: () => this.run(this.withView((view) => view.cycleTab(-1))),
    });
    this.registerEvent(
      this.app.workspace.on('editor-menu', (menu, editor, info) => {
        const selection = selectionFrom(editor, info);
        if (!selection) return;
        menu.addItem((item) => {
          item
            .setTitle(t('cmdSendSelection'))
            .setIcon(AGENTHUB_ICON)
            .onClick(() => this.run(this.withView((view) => view.attachSelection(selection))));
        });
      }),
    );
  }

  /** Opens an additional AgentHub view with its own session, split below the current one. */
  private async openNewView(): Promise<void> {
    const leaf = this.app.workspace.getRightLeaf(true);
    if (!leaf) return;
    await leaf.setViewState({ type: VIEW_TYPE_AGENTHUB, active: true });
    await this.app.workspace.revealLeaf(leaf);
  }

  /** Opens (or reveals) the view and runs `action` on it. */
  private async withView(action: (view: AgentHubView) => void): Promise<void> {
    const view = await this.activateView();
    if (view) action(view);
  }

  override onunload(): void {
    // No agent process may outlive the plugin (RNF-02).
    this.run(
      this.sessions
        .disposeAll()
        .finally(() => this.processes.killAll())
        .finally(() => this.sessionStore?.dispose()),
    );
  }

  // ── SettingsHost ───────────────────────────────────────────────────────────

  async updateSettings(change: (settings: AgentHubSettings) => void): Promise<void> {
    change(this.settings);
    this.agents.setAgents(this.settings.agents, this.settings.agentAliases);
    await this.saveData(this.settings);
    // Views read settings while rendering: redraw them so appearance changes apply at once.
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_AGENTHUB)) {
      if (leaf.view instanceof AgentHubView) leaf.view.refresh();
    }
  }

  detectAgent(id: string): Promise<DetectionResult> {
    return this.agents.detect(id);
  }

  setDefaultAgent(agentId: string): void {
    const agent = this.agents.config(agentId);
    if (!agent?.enabled || this.settings.defaultAgentId === agent.id) return;
    this.run(
      this.updateSettings((s) => {
        s.defaultAgentId = agent.id;
      }).then(() => {
        new Notice(t('noticeDefaultAgent', { agent: agent.label }));
      }),
    );
  }

  redetectAgents(): void {
    this.loginShell.invalidate();
    this.agents.invalidate();
  }

  // ── ViewHost ───────────────────────────────────────────────────────────────

  openSettings(): void {
    if (!openPluginSettings(this.app, this.manifest.id)) new Notice(t('settingsButton'));
  }

  async exportSession(state: SessionViewState): Promise<void> {
    if (state.items.length === 0) {
      new Notice(t('exportEmpty'));
      return;
    }
    const now = new Date();
    const markdown = sessionToMarkdown(
      state,
      {
        agent: this.agents.config(state.agentId)?.label ?? state.agentId,
        you: t('you'),
        thinking: t('thinking'),
        plan: t('planTitle'),
        permission: t('permissionTitle'),
        image: t('exportImage'),
        notice: (item) => noticeText(item.notice),
        vaultPath: (path) => {
          const relative = this.notes.displayPath(path);
          return relative !== path || !path.startsWith('/') ? relative : null;
        },
      },
      now,
    );
    const folder = normalizePath(this.settings.exportFolder || '/');
    if (folder !== '/' && !this.app.vault.getFolderByPath(folder)) {
      await this.app.vault.createFolder(folder);
    }
    let path = normalizePath(`${folder}/${exportFileName(state.title, now)}`);
    for (let n = 2; this.app.vault.getFileByPath(path); n++) {
      path = path.replace(/( \(\d+\))?\.md$/, ` (${n}).md`);
    }
    const file = await this.app.vault.create(path, markdown);
    await this.app.workspace.getLeaf(true).openFile(file);
    new Notice(t('exportDone', { path }));
  }

  workingDirectory(): string {
    const { cwdMode, customCwd } = this.settings;
    const base = vaultBasePath(this.app) ?? '';
    if (cwdMode === 'custom' && customCwd) return customCwd;
    if (cwdMode === 'active-note-folder') {
      // Folder of the note open when the session starts; notes at the root use the vault itself.
      const folder = this.notes.activeNotePath()?.split('/').slice(0, -1).join('/');
      if (folder) return `${base}/${folder}`;
    }
    return base;
  }

  // ── internals ──────────────────────────────────────────────────────────────

  /** Reveals the existing AgentHub view or opens one in the right sidebar. */
  async activateView(): Promise<AgentHubView | null> {
    const { workspace } = this.app;
    let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE_AGENTHUB)[0] ?? null;

    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (!leaf) return null;
      await leaf.setViewState({ type: VIEW_TYPE_AGENTHUB, active: true });
    }

    await workspace.revealLeaf(leaf);
    return leaf.view instanceof AgentHubView ? leaf.view : null;
  }

  private sessionOptions(agentId: string): SessionOptions {
    const agent = this.agents.config(agentId);
    return {
      cwd: this.workingDirectory(),
      config: initialSessionConfig(agentId, agent?.config),
      systemPromptAppend: renderInstructions(this.settings.vaultInstructions, {
        configDir: this.app.vault.configDir,
      }),
    };
  }

  /**
   * Account limits read outside the turn: Codex via `codex app-server` (ADR-040), Antigravity via
   * `agy usage --json` (ADR-044). Claude reports its own inside the turn.
   */
  private readLimits(agentId: string): Promise<RateLimits | null> {
    const agent = this.agents.config(agentId);
    if (!this.settings.showUsage || !agent) return Promise.resolve(null);
    if (isCodexCommand(agent.command, agent.args)) return this.codexLimits.get();
    if (isAntigravityCommand(agent.command)) return this.antigravityCache(agent.command).get();
    return Promise.resolve(null);
  }

  private antigravityCache(command: string): LimitsCache {
    let cache = this.antigravityLimits.get(command);
    if (!cache) {
      cache = new LimitsCache(async () => {
        const agy = await this.resolveCommand(command);
        if (!agy) return null;
        const result = await readCommandJson({
          command: agy.path,
          args: ['usage', '--json'],
          env: agy.env,
          cwd: this.workingDirectory(),
          registry: this.processes,
        });
        return antigravityLimits(result);
      });
      this.antigravityLimits.set(command, cache);
    }
    return cache;
  }

  /** Built per call so PATH settings apply immediately (ADR-017). */
  private resolveCommand(command: string): Promise<ResolvedCommand | null> {
    return new CommandResolver({
      baseEnv: process.env,
      platform: process.platform,
      extraPath: this.settings.extraPath,
      loginShell: this.settings.resolveLoginShell ? this.loginShell : undefined,
      fallbackDirs: installerBinDirs(process.platform, process.env),
    }).resolve(command);
  }

  /** Runs a UI-triggered task so a failure is logged and shown instead of becoming an unhandled rejection. */
  private run(task: Promise<unknown>): void {
    task.catch((error: unknown) => {
      console.error('[AgentHub]', error);
      new Notice(`AgentHub: ${error instanceof Error ? error.message : String(error)}`);
    });
  }
}

/** The editor's selection as prompt context, or `null` when nothing is selected. */
function selectionFrom(editor: Editor, info: MarkdownFileInfo): SelectionRef | null {
  const text = editor.getSelection();
  const path = info.file?.path;
  if (!text.trim() || !path) return null;
  return {
    path,
    text,
    fromLine: editor.getCursor('from').line + 1,
    toLine: editor.getCursor('to').line + 1,
  };
}
