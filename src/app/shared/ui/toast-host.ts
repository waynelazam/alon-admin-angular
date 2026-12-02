import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Toast, ToastService, ToastTone } from '../../core/toast.service';
import { Icon, IconName } from './icon';

const ICON: Record<ToastTone, { name: IconName; color: string }> = {
  info: { name: 'info', color: 'text-primary-on-shell' },
  success: { name: 'check-circle', color: 'text-[#5fd3a8]' },
  warning: { name: 'alert', color: 'text-sun' },
  danger: { name: 'x-circle', color: 'text-[#ff8a80]' },
};

/** Place once in the app root: <ui-toast-host /> */
@Component({
  selector: 'ui-toast-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: {
    class: 'fixed z-50 bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96 flex flex-col gap-2 pointer-events-none',
    'aria-live': 'polite',
  },
  template: `
    @for (t of toasts.toasts(); track t.id) {
      <div class="pointer-events-auto animate-toast-in flex gap-3 rounded-control bg-shell text-white p-4 shadow-float"
        [attr.role]="t.tone === 'danger' ? 'alert' : 'status'">
        <ui-icon [name]="icon(t).name" [class]="icon(t).color" class="mt-px" />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold">{{ t.title }}</p>
          @if (t.message) { <p class="mt-0.5 text-sm text-white/70">{{ t.message }}</p> }
        </div>
        @if (t.action) {
          <button type="button" class="self-center text-sm font-semibold text-sun hover:underline cursor-pointer"
            (click)="t.action.run(); toasts.dismiss(t.id)">{{ t.action.label }}</button>
        }
        <button type="button" aria-label="Dismiss" (click)="toasts.dismiss(t.id)"
          class="-m-1 h-8 w-8 grid place-items-center rounded-md text-white/60 hover:bg-white/10 hover:text-white cursor-pointer">
          <ui-icon name="x" [size]="16" />
        </button>
      </div>
    }
  `,
})
export class ToastHost {
  protected readonly toasts = inject(ToastService);
  protected icon(t: Toast) { return ICON[t.tone]; }
}
