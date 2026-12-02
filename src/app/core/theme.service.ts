import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';

export type AccentId = 'cobalt' | 'lagoon' | 'fern' | 'ube' | 'rosewood' | 'graphite';
export type Mode = 'light' | 'dark' | 'system';

export interface Accent {
  id: AccentId;
  name: string;
  /** Swatch colors only. The real values live in styles.css. */
  light: string;
  dark: string;
  description: string;
}

/** Keep in sync with the [data-accent] blocks in styles.css */
export const ACCENTS: Accent[] = [
  { id: 'cobalt', name: 'Cobalt', light: '#3049c9', dark: '#93a3f2', description: 'Calm blue, the default' },
  { id: 'lagoon', name: 'Lagoon', light: '#0e706c', dark: '#67c2b9', description: 'Deep sea teal' },
  { id: 'fern', name: 'Fern', light: '#3a6f44', dark: '#92c39b', description: 'Soft forest green' },
  { id: 'ube', name: 'Ube', light: '#674c99', dark: '#bba7e8', description: 'Muted purple yam' },
  { id: 'rosewood', name: 'Rosewood', light: '#a2435a', dark: '#e9a2b2', description: 'Dusty rose' },
  { id: 'graphite', name: 'Graphite', light: '#475569', dark: '#aab6c8', description: 'Neutral slate grey' },
];

const KEY = 'alon.theme';

/**
 * Theme state. Writes data-accent and data-mode on <html>; styles.css does the rest.
 * The same logic runs in a tiny script in index.html so the saved theme applies before Angular starts.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly media = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');

  readonly accent = signal<AccentId>('cobalt');
  readonly mode = signal<Mode>('system');
  private readonly systemDark = signal(this.media?.matches ?? false);

  /** The mode actually on screen once 'system' is resolved */
  readonly isDark = computed(() => (this.mode() === 'system' ? this.systemDark() : this.mode() === 'dark'));
  readonly current = computed(() => ACCENTS.find((a) => a.id === this.accent())!);

  constructor() {
    const saved = this.read();
    if (saved) {
      if (ACCENTS.some((a) => a.id === saved.accent)) this.accent.set(saved.accent);
      if (['light', 'dark', 'system'].includes(saved.mode)) this.mode.set(saved.mode);
    }
    this.media?.addEventListener?.('change', (e) => this.systemDark.set(e.matches));

    let first = true;
    effect(() => {
      const root = this.doc.documentElement;
      // Fade colors on user changes, never on first paint
      if (!first) {
        root.classList.add('theme-transition');
        setTimeout(() => root.classList.remove('theme-transition'), 250);
      }
      first = false;
      root.dataset['accent'] = this.accent();
      root.dataset['mode'] = this.isDark() ? 'dark' : 'light';
      this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', this.isDark() ? '#12161d' : '#f3f5f8');
      try { localStorage.setItem(KEY, JSON.stringify({ accent: this.accent(), mode: this.mode() })); } catch {}
    });
  }

  setAccent(id: AccentId) { this.accent.set(id); }
  setMode(mode: Mode) { this.mode.set(mode); }

  private read(): { accent: AccentId; mode: Mode } | null {
    try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
  }
}
