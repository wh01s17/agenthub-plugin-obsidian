// Creates, finds and closes chat sessions (plan §4.2). The idle reaper and persistence come in Fase 4.

import type { AgentAdapter, SessionOptions } from './AgentAdapter';
import { ChatSession, type HostServices } from './ChatSession';
import type { AgentId, ConfigOption, RateLimits, TranscriptItem } from './types';
import type { ConfirmDangerousMode } from './permissionModes';
import { TurnLimiter } from './TurnLimiter';

export interface SessionManagerDeps {
  getAdapter(agentId: AgentId): AgentAdapter | undefined;
  host: HostServices;
  /** Per-agent options (cwd, initial config, vault instructions). */
  sessionOptions(agentId: AgentId): SessionOptions;
  newId?: () => string;
  onCreate?: (session: ChatSession) => void;
  /** Options each agent announced when it last started (shown before it starts again). */
  knownConfigOptions?: (agentId: AgentId) => ConfigOption[] | undefined;
  rememberConfigOptions?: (agentId: AgentId, options: ConfigOption[]) => void;
  /** Keeps an option the user chose (mode, model…) as the agent's initial value for new sessions. */
  rememberConfigChoice?: (agentId: AgentId, id: string, value: string) => void;
  confirmDangerousMode?: ConfirmDangerousMode;
  /** Sessions that may run a turn at once; 0 or absent = no limit (ADR-034). */
  maxWorking?: () => number;
  /**
   * Account usage limits for agents that do not report them during a turn (Codex, ADR-040);
   * `null` when unknown or not wanted.
   */
  readLimits?: (agentId: AgentId) => Promise<RateLimits | null>;
  /** Current id of an agent saved under an older one (merged agents, ADR-045). */
  resolveAgentId?: (agentId: AgentId) => AgentId;
}

export class SessionManager {
  private readonly sessions = new Map<string, ChatSession>();
  private counter = 0;
  /** Shared by every session, whatever view or tab shows it. */
  readonly turns: TurnLimiter;

  constructor(private readonly deps: SessionManagerDeps) {
    this.turns = new TurnLimiter(() => deps.maxWorking?.() ?? 0);
  }

  /** Returns `undefined` when the agent is unknown (e.g. removed from settings). */
  create(agentId: AgentId, localId?: string): ChatSession | undefined {
    const adapter = this.deps.getAdapter(agentId);
    if (!adapter) return undefined;
    const id = localId ?? this.deps.newId?.() ?? `session-${Date.now()}-${++this.counter}`;
    const session = new ChatSession({
      localId: id,
      adapter,
      host: this.deps.host,
      options: this.deps.sessionOptions(agentId),
      ...this.configHooks(agentId),
    });
    this.sessions.set(id, session);
    this.deps.onCreate?.(session);
    return session;
  }

  /** Reopens a stored session under its original local id (plan T4.2/T4.3). */
  restore(stored: {
    localId: string;
    agentId: AgentId;
    title: string;
    nativeSessionId?: string;
    items: TranscriptItem[];
  }): ChatSession | undefined {
    const existing = this.sessions.get(stored.localId);
    if (existing) return existing;
    const agentId = this.deps.resolveAgentId?.(stored.agentId) ?? stored.agentId;
    const adapter = this.deps.getAdapter(agentId);
    if (!adapter) return undefined;
    const session = new ChatSession({
      localId: stored.localId,
      adapter,
      host: this.deps.host,
      options: this.deps.sessionOptions(agentId),
      title: stored.title,
      restore: { items: stored.items, nativeSessionId: stored.nativeSessionId },
      ...this.configHooks(agentId),
    });
    this.sessions.set(stored.localId, session);
    this.deps.onCreate?.(session);
    return session;
  }

  private configHooks(agentId: AgentId) {
    return {
      confirmDangerousMode: this.deps.confirmDangerousMode,
      turns: this.turns,
      initialConfigOptions: this.deps.knownConfigOptions?.(agentId),
      onAgentReady: (options: ConfigOption[]) =>
        this.deps.rememberConfigOptions?.(agentId, options),
      onConfigChosen: (id: string, value: string) =>
        this.deps.rememberConfigChoice?.(agentId, id, value),
      readLimits: this.deps.readLimits && (() => this.deps.readLimits?.(agentId) ?? null),
    };
  }

  get(localId: string): ChatSession | undefined {
    return this.sessions.get(localId);
  }

  list(): ChatSession[] {
    return [...this.sessions.values()];
  }

  async close(localId: string): Promise<void> {
    const session = this.sessions.get(localId);
    this.sessions.delete(localId);
    await session?.dispose();
  }

  /** Stops agents idle for longer than `idleMs` (their sessions stay open). Returns how many. */
  async reapIdle(idleMs: number, now = Date.now()): Promise<number> {
    const idle = [...this.sessions.values()].filter(
      (session) => session.hasAgent && !session.busy && now - session.lastActivity >= idleMs,
    );
    await Promise.all(idle.map((session) => session.suspend()));
    return idle.length;
  }

  async disposeAll(): Promise<void> {
    const sessions = [...this.sessions.values()];
    this.sessions.clear();
    await Promise.all(sessions.map((session) => session.dispose()));
  }
}
