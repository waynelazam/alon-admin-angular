import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { Icon } from './icon';
import { Sparkline } from './sparkline';

/**
 * KPI tile.
 * <ui-stat-card label="Revenue" value="₱1.28M" [delta]="12.4" [trend]="[...]" period="vs last month" />
 * Set [invert]="true" when a drop is good news (e.g. refund rate).
 */
@Component({
  selector: 'ui-stat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Sparkline],
  host: { class: 'block rounded-card border border-line bg-surface p-5' },
  template: `
    <p class="text-sm font-medium text-muted">{{ label() }}</p>
    <div class="mt-2 flex items-end justify-between gap-3">
      <p class="font-display text-h2 font-semibold tnum tracking-tight">{{ value() }}</p>
      @if (trend(); as t) {
        <ui-sparkline [data]="t" class="w-24 h-9 mb-1.5" [class]="good() ? 'text-success' : 'text-danger'" />
      }
    </div>
    @if (delta() !== undefined) {
      <p class="mt-3 flex items-center gap-1.5 text-[13px]">
        <span class="inline-flex items-center gap-0.5 font-semibold tnum" [class]="good() ? 'text-success' : 'text-danger'">
          <ui-icon [name]="up() ? 'arrow-up' : 'arrow-down'" [size]="14" [stroke]="2.25" />
          {{ up() ? '+' : '' }}{{ delta() }}%
        </span>
        <span class="text-muted">{{ period() }}</span>
      </p>
    }
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input<number>();
  readonly period = input('vs last period');
  readonly trend = input<number[]>();
  readonly invert = input(false, { transform: booleanAttribute });

  protected readonly up = computed(() => (this.delta() ?? 0) >= 0);
  protected readonly good = computed(() => this.up() !== this.invert());
}
