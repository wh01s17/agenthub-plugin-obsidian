import { cleanup } from '@testing-library/preact';
import { afterEach } from 'vitest';

// The plugin uses `window` timers (Obsidian popout windows); tests in the Node environment have no `window`.
globalThis.window ??= globalThis as unknown as Window & typeof globalThis;

// Obsidian adds `createEl`/`createDiv` to every element; a minimal version for jsdom tests.
if (typeof HTMLElement !== 'undefined' && !('createEl' in HTMLElement.prototype)) {
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  type Info = { cls?: string; text?: string; href?: string };
  proto.createEl = function (this: HTMLElement, tag: string, o?: Info) {
    const el = this.ownerDocument.createElement(tag);
    if (o?.cls) el.className = o.cls;
    if (o?.text) el.textContent = o.text;
    if (o?.href) el.setAttribute('href', o.href);
    return this.appendChild(el);
  };
  proto.createDiv = function (
    this: { createEl: (tag: string, o?: Info) => HTMLElement },
    o?: Info,
  ) {
    return this.createEl('div', o);
  };
  proto.toggleClass = function (this: HTMLElement, cls: string, value: boolean) {
    this.classList.toggle(cls, value);
  };
  proto.createSpan = function (
    this: { createEl: (tag: string, o?: Info) => HTMLElement },
    o?: Info,
  ) {
    return this.createEl('span', o);
  };
}

// Without `globals: true`, Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});
