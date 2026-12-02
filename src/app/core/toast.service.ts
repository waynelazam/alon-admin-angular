import { Injectable, signal } from '@angular/core';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
  /** Optional action, e.g. "Undo" */
  action?: { label: string; run: () => void };
}

export interface ToastOptions {
  message?: string;
  action?: Toast['action'];
  /** Milliseconds before auto-dismiss. 0 keeps it until closed. Default 5000. */
  duration?: number;
}

/**
 * App-wide toast notifications.
 *
 *   inject(ToastService).success('Order shipped', { message: '#1042 is on its way' });
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<Toast[]>([]);

  show(tone: ToastTone, title: string, opts: ToastOptions = {}): number {
    const id = this.nextId++;
    const toast: Toast = { id, tone, title, message: opts.message, action: opts.action };
    // Newest on top, keep at most 4 on screen
    this.toasts.update((list) => [toast, ...list].slice(0, 4));
    const duration = opts.duration ?? 5000;
    if (duration > 0) setTimeout(() => this.dismiss(id), duration);
    return id;
  }

  info(title: string, opts?: ToastOptions) { return this.show('info', title, opts); }
  success(title: string, opts?: ToastOptions) { return this.show('success', title, opts); }
  warning(title: string, opts?: ToastOptions) { return this.show('warning', title, opts); }
  danger(title: string, opts?: ToastOptions) { return this.show('danger', title, opts); }

  dismiss(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
