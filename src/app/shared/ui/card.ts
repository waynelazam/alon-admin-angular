import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/**
 * Card — the main container.
 *
 * <ui-card title="Recent orders" subtitle="Last 7 days">
 *   <button card-actions class="btn btn-secondary btn-sm">View all</button>
 *   ...body...
 *   <div card-footer>...</div>
 * </ui-card>
 *
 * variant: 'surface' (default) | 'sunken' (grey well) | 'ink' (dark shell color, for one highlight per page)
 */
@Component({
  selector: 'ui-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col rounded-card overflow-hidden',
    '[class.bg-surface]': "variant() === 'surface'",
    '[class.border]': "variant() !== 'ink'",
    '[class.border-line]': "variant() !== 'ink'",
    '[class.bg-sunken]': "variant() === 'sunken'",
    '[class.bg-shell]': "variant() === 'ink'",
    '[class.text-white]': "variant() === 'ink'",
  },
  template: `
    @if (title()) {
      <header class="flex items-start justify-between gap-4 px-5 pt-5">
        <div class="min-w-0">
          <h3 class="font-display text-h4 font-semibold">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="mt-0.5 text-sm" [class]="variant() === 'ink' ? 'text-white/65' : 'text-muted'">{{ subtitle() }}</p>
          }
        </div>
        <div class="flex items-center gap-2 shrink-0"><ng-content select="[card-actions]" /></div>
      </header>
    }
    <div class="flex-1" [class.p-5]="padded()"><ng-content /></div>
    <ng-content select="[card-footer]" />
  `,
})
export class Card {
  readonly title = input<string>();
  readonly subtitle = input<string>();
  readonly variant = input<'surface' | 'sunken' | 'ink'>('surface');
  readonly padded = input(true, { transform: booleanAttribute });
}
