import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Brand mark: a four-point star. Replace with your logo. */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-2.5' },
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--color-primary)" />
      <path d="M16 6c.9 5.4 4.6 9.1 10 10-5.4.9-9.1 4.6-10 10-.9-5.4-4.6-9.1-10-10 5.4-.9 9.1-4.6 10-10z" fill="var(--color-sun)" />
    </svg>
    @if (withText()) {
      <span class="font-display text-xl font-bold tracking-tight">Alon</span>
    }
  `,
})
export class Logo {
  readonly size = input(32);
  readonly withText = input(true);
}
