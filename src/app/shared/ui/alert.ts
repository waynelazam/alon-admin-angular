import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output, signal } from '@angular/core';
import { Icon, IconName } from './icon';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const TONE: Record<AlertTone, { box: string; icon: IconName; iconColor: string }> = {
  info: { box: 'bg-primary-soft border-primary/25', icon: 'info', iconColor: 'text-primary' },
  success: { box: 'bg-success-soft border-success/25', icon: 'check-circle', iconColor: 'text-success' },
  warning: { box: 'bg-warning-soft border-warning/25', icon: 'alert', iconColor: 'text-warning' },
  danger: { box: 'bg-danger-soft border-danger/25', icon: 'x-circle', iconColor: 'text-danger' },
};

/**
 * Inline notification that sits in the page flow.
 *
 * <ui-alert tone="warning" title="Payment method expiring" dismissible>
 *   Update your card before Dec 31 to avoid failed payouts.
 *   <button alert-actions class="btn btn-secondary btn-sm">Update card</button>
 * </ui-alert>
 */
@Component({
  selector: 'ui-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'block', '[class.hidden]': 'closed()' },
  template: `
    <div class="flex gap-3 rounded-control border p-4" [class]="tone().box"
      [attr.role]="toneName() === 'danger' ? 'alert' : 'status'">
      <ui-icon [name]="tone().icon" [class]="tone().iconColor" class="mt-px" />
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-ink">{{ title() }}</p>
        <div class="mt-0.5 text-sm text-ink-soft"><ng-content /></div>
        <div class="mt-3 flex flex-wrap gap-2 empty:hidden"><ng-content select="[alert-actions]" /></div>
      </div>
      @if (dismissible()) {
        <button type="button" class="-m-1 h-8 w-8 grid place-items-center rounded-md text-muted hover:bg-ink/10 cursor-pointer"
          aria-label="Dismiss" (click)="close()">
          <ui-icon name="x" [size]="16" />
        </button>
      }
    </div>
  `,
})
export class Alert {
  readonly toneName = input<AlertTone>('info', { alias: 'tone' });
  readonly title = input.required<string>();
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = output<void>();

  protected readonly closed = signal(false);
  protected readonly tone = computed(() => TONE[this.toneName()]);

  close() {
    this.closed.set(true);
    this.dismissed.emit();
  }
}
