# Changelog

Notable changes to AgentHub. Versions follow the release policy in `plan.md` §8.4.

## [Unreleased]

### Changed

- Codex adapter (`@agentclientprotocol/codex-acp`) updated to 2.18.0.
- Claude Code adapter (`@agentclientprotocol/claude-agent-acp`) updated to 0.120.1.

## [0.12.0] - 2026-12-18

### Added

- Choose the default agent quickly: in the chat's agent list, right-click an agent to make it the default without switching to it; the list shows "default" at the right of that agent (and "legacy" or "not installed" where they apply). In settings, right-click an agent or use the default agent dropdown.
- The agent selector is now AgentHub's own list, with each agent's logo, instead of the system dropdown.

## [0.11.1] - 2026-12-18

### Changed

- Codex adapter (`@agentclientprotocol/codex-acp`) updated to 2.16.1.
- Claude Code adapter (`@agentclientprotocol/claude-agent-acp`) updated to 0.118.1.

## [0.11.0] - 2026-12-18

### Changed

- Custom agents you set up for Antigravity before 0.10.0 (`agy acp` with any path, wrapped in `cmd /c`, `sh -c` or `powershell -c`, or community adapters such as `agy-agent-acp`, `google-antigravity-acp`, or `agy-acp`) become the built-in **Antigravity** agent automatically. Extra `agy acp` flags, environment variables, saved options, the enabled state, the default agent, and their place in the list carry over, and their saved sessions still open. Paths in standard folders become a plain `agy` so settings synced between Windows, macOS, and Linux keep working. `wsl agy acp` is left as is.
- Gemini CLI (legacy) moves to the end of the agent list, in settings and in the agent selector. New custom agents are added before it.

## [0.10.0] - 2026-12-18

### Added

- Antigravity CLI support out of the box: a built-in **Antigravity** agent (`agy acp`), enabled by default, also for existing installs. Sign in once with `agy login`.
- When an agent's command is not found, the agent selector marks it as "(not installed)", and the chat and the agent's settings show install steps for Windows, macOS, and Linux (commands to copy, Node.js when needed, sign-in, official docs) with a **Check again** button.
- The usage ring also shows Antigravity's account quota (its weekly limit, read with `agy usage --json` when a session starts and after each turn, at most once a minute).
- Gemini CLI is marked as legacy in the agent selector, the chat, and settings, with the reason (Google replaced it with Antigravity CLI; since 18 June 2026 it only works with a paid Gemini API key), a link to Google's announcement, and a button to switch to Antigravity.
- Antigravity, GitHub Copilot, and Grok show their logos (from Lobe Icons) instead of a monogram.
- AgentHub also looks for agent commands in the folders the official installers use (`~/.local/bin`, `%LOCALAPPDATA%\agy\bin`) when they are not in Obsidian's PATH.

## [0.9.0] - 2026-11-25

### Changed

- Notes cited in a message show as compact chips with the file name (full path on hover, click to open) instead of the raw `@[[path]]` text and a "Note: …" line for each one.
- Picking a note with `@` writes a short `@name` in the message box (the full path only when two notes share a name); the agent still gets the full link. Mentions are highlighted in the box. Tab titles use the short name too.

## [0.8.1] - 2026-11-24

### Fixed

- Codex did not list the newest models (such as GPT-6.2). The Codex adapter is updated to 2.12.0, and saved Codex settings that still pin an older adapter version move to the new one (commands you changed are kept).

### Changed

- Claude Code adapter (`@agentclientprotocol/claude-agent-acp`) updated to 0.112.0.

## [0.8.0] - 2026-10-28

### Added

- Usage limits ring at the right of the message box: how much of the 5-hour and weekly limits you have used, alternating every 7 seconds (`5h`, `w`), with both and their reset times on hover. Claude Code reports them during its turns; for Codex, AgentHub asks `codex app-server` (at most once a minute). Hidden when **Show usage** is off.

## [0.7.0] - 2026-10-28

### Fixed

- A command sent as the first message of a session (such as `/skills`) reached the agent as ordinary text. Commands are now sent on their own: without the vault instructions in front and without the current note.

### Added

- AgentHub commands in the message box: `/new` (or `/clear`), `/resume`, `/export`, `/help`, and `/model` / `/mode` (opens the option, or sets it: `/model opus`). If the agent has a command with the same name, the agent's command runs instead, except that `/model`, `/mode` and `/skills` typed alone always open AgentHub's menu (agents only answer them with text in AgentHub).
- `/skills` opens a list of the agent's skills to pick one (Codex).
- The `/` list now scrolls through every command (agents announce hundreds), shows AgentHub's commands first, and shows what each command expects after its name.
- Type **`$`** to complete skills from agents that name them that way (Codex).
- **`@`** now lists every file and folder in the vault, not only notes. Mentioned images (PNG, JPEG, GIF, WebP) are sent as images.

## [0.6.0] - 2026-10-11

### Added

- Keep writing while the agent works: messages sent during a turn are queued above the message box and sent in order when the turn ends. Each queued message can be edited, removed, or sent now (which stops the current turn). Stopping a turn pauses the queue; the next message resumes it.
- GitHub Copilot (`copilot --acp`) and Grok (`grok agent stdio`) as built-in agents. Existing installations get them disabled; enable them in settings.
- Copilot's Autopilot mode and its allow-all switch ask for confirmation like the other unrestricted modes.

## [0.5.1] - 2026-10-06

### Fixed

- In a narrow pane the whole view could scroll sideways and push the message box buttons out of sight: the label of an on/off option pill escaped the pill row. Long note paths in messages and tool details now wrap instead of widening the view.

## [0.5.0] - 2026-10-05

### Added

- Images in the chat: paste a screenshot (**Ctrl/Cmd+V**), drop image files on the message box, or pick them with the **Attach images** button. Thumbnails can be removed before sending, and you can send images without text. Sent images appear in the conversation (click to enlarge) and in the session history.
- Large images are scaled down to fit the agents' limits, and formats they do not accept (such as BMP) are converted. Up to 10 images per message.
- If an agent does not accept images, the message is sent without them and the conversation says so.

### Fixed

- Saved conversations that included the "could not continue the previous conversation" notice lost that entry when reopened.

## [0.4.1] - 2026-10-02

### Fixed

- History rows highlight as one rounded row on hover, without the inner button border and shadow; the current session shows a soft accent bar, and keyboard focus rings the whole row.

## [0.4.0] - 2026-10-02

### Added

- Setting to limit how many agents work at once across tabs and panes (off by default). Extra messages wait their turn, shown as "Waiting for another tab to finish…" and a hollow dot on the tab; **Stop** takes a waiting message out of the queue without sending it.
- Notice when an agent edits a file that an agent in another open tab or pane has also edited (can be turned off in settings). Nothing is blocked.
- Reorder tabs by dragging them, or with **Ctrl/Cmd+Shift+Left/Right** on a focused tab.

## [0.3.0] - 2026-10-02

### Added

- Tabs: several conversations side by side in one view, each with its own agent and process. Switching tabs does not interrupt any of them, and each tab keeps its draft.
- Tab indicators for working, waiting for permission, error, and finished-but-unread; a permission request from a hidden tab also shows a notice. Nothing is ever approved automatically.
- Commands to open, close, and switch tabs (no default hotkeys). Double-click a tab to rename it.
- The tab bar sits at the top of the view and keeps the active tab in view when you switch tabs.
- The unrestricted mode confirmation names the tab that asks for it.

### Changed

- Sessions opened from history open in their own tab (or in the current one while it is still empty) instead of replacing the conversation you are in.
- The view saves its list of tabs; layouts saved by 0.2.x reopen as a single tab.
- Renaming a session in the history panel also renames its open tab.

## [0.2.1] - 2026-10-02

### Fixed

- A new permission request scrolls into view even if you scrolled up, so its buttons are never hidden below the message box.
- The conversation stays at the bottom while replies finish rendering, instead of stopping a little above the latest content.

## [0.2.0] - 2026-10-02

### Added

- Appearance settings: message style (bubbles, cards, or plain), density, text size, accent color (agent or theme), placement of the agent options, expanded tool calls, and usage display. Changes apply to open views at once.
- Agent options (mode, model, effort…) as pills in the message box, with a panel that lists each choice and its description; effort levels show as a level meter, and unrestricted modes are highlighted in red.
- The mode, model, and other agent options you choose are kept for new sessions and after restarting Obsidian. Unrestricted modes still ask for confirmation each time the agent starts.
- Two-state agent options, such as fast mode, appear as switches with their name.
- Up and Down in the message box recall the prompts sent since Obsidian started, like a shell history. The history is not saved.

### Changed

- Refreshed design: message bubbles, rounded message box with a round send button and context at the top, softer cards for tools and plans, and a permission card with one primary action.
- Agent options appear in the message box by default; the previous selectors above the conversation remain available in settings.
- README screenshots retaken for the new design, including the agent options panel, context, and appearance settings.
- README adds a table of contents and installation from the community plugin directory; screenshots are shown expanded, two per row.

### Fixed

- Agent detection in settings shortens paths in your home folder to `~`.
- Tool and permission titles show paths relative to the vault instead of full system paths.
- Reopening a conversation no longer stops the agent when it cannot continue the saved session (Gemini after restarting Obsidian): a new session starts and the view says that the earlier context was not restored.
- The suggestion list follows the highlighted item while moving with the arrow keys, and long descriptions are limited to two lines.

## [0.1.1] - 2026-10-02

### Changed

- README discloses external processes, network use, adapter downloads by `npx`, required accounts, and file access outside the vault, as required by the Obsidian developer policies.
- Release assets include GitHub artifact attestations to prove they were built from this repository.

### Fixed

- Timers in the agent connection, process cleanup, and session saving use `window` timers, for compatibility with Obsidian popout windows.
- The visually hidden text used for screen readers no longer relies on `clip-path`, which older Obsidian versions only partially support.

## [0.1.0] - 2026-10-02

### Added

- Changelog covering published releases.
- Release acceptance checklist and completion guide.

### Fixed

- Version synchronization instructions now use a manual version bump without creating tags with a `v` prefix.
- Permission buttons with long command labels wrap to fit the panel, including when zoomed.
- User messages and attachment labels support mouse text selection and copying.

## [0.0.5] - 2026-10-01

### Added

- Confirmation dialog and visible warning for unrestricted modes.
- Model and mode selectors for agents using older ACP fields, including Gemini CLI.

### Changed

- Codex starts in read-only mode unless an initial mode is explicitly configured.
- User messages have a visible author label, background, accent border, and spacing between turns.
- Original Claude, Codex, Gemini, and OpenCode logos; monograms for custom agents.
- Activity animations respect reduced motion preferences.
- Improved label/status contrast and dialog layout in narrow panels.

### Fixed

- Plugin manifest author set to `wh01s17`.

## [0.0.4] - 2026-10-01

### Added

- Searchable settings through the Obsidian 1.13+ declarative API, with compatibility for older versions.

### Fixed

- The startup status returns to Ready after early agent initialization finishes.

## [0.0.3] - 2026-10-01

### Added

- First documented public release: ACP chat, streaming, tools, permissions, and agent options.
- Active note context, selections, mentions, and command autocomplete.
- Persistent history, session resumption, note exports, and additional views.
- Edit diffs, English/Spanish localization, and paginated conversation history.
- Working directory option for the current note's folder.

### Changed

- Markdown rendering runs in blocks to keep the interface responsive during long responses.

### Fixed

- Code fences and vault-relative links in exported notes.

Version 0.0.1 was scaffolding. Version 0.0.2 had a tag and a draft that was later deleted. Neither was a public release.

[Unreleased]: https://github.com/wh01s17/agenthub-plugin-obsidian/compare/0.12.0...HEAD
[0.12.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.12.0
[0.11.1]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.11.1
[0.11.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.11.0
[0.10.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.10.0
[0.9.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.9.0
[0.8.1]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.8.1
[0.8.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.8.0
[0.7.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.7.0
[0.6.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.6.0
[0.5.1]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.5.1
[0.5.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.5.0
[0.4.1]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.4.1
[0.4.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.4.0
[0.3.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.3.0
[0.2.1]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.2.1
[0.2.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.2.0
[0.1.1]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.1.1
[0.1.0]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.1.0
[0.0.5]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.0.5
[0.0.4]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.0.4
[0.0.3]: https://github.com/wh01s17/agenthub-plugin-obsidian/releases/tag/0.0.3
