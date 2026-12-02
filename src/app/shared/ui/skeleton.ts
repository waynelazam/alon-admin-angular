import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';

/**
 * Skeleton primitive — a grey placeholder shape shown while content loads.
 *
 * <ui-skeleton />                         one line of text (full width)
 * <ui-skeleton width="40%" />             shorter line
 * <ui-skeleton shape="circle" size="40" /> avatar
 * <ui-skeleton shape="block" height="220px" /> chart / image area
 *
 * Wrap a loading region with aria-busy="true" and a visually hidden "Loading…" label;
 * the shapes themselves are hidden from screen readers.
 */
@Component({
  selector: 'ui-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    class: 'skeleton block shrink-0',
    '[class.rounded-full]': "shape() === 'circle'",
    '[class.rounded-md]': "shape() === 'line'",
    '[class.rounded-control]': "shape() === 'block'",
    '[style.width]': 'w()',
    '[style.height]': 'h()',
  },
  template: '',
})
export class Skeleton {
  readonly shape = input<'line' | 'circle' | 'block'>('line');
  readonly width = input<string>();
  readonly height = input<string>();
  /** Diameter in px for circles */
  readonly size = input(40, { transform: numberAttribute });

  protected readonly w = computed(() =>
    this.shape() === 'circle' ? `${this.size()}px` : (this.width() ?? '100%'),
  );
  protected readonly h = computed(() =>
    this.shape() === 'circle' ? `${this.size()}px` : (this.height() ?? (this.shape() === 'line' ? '0.75rem' : '8rem')),
  );
}

/** Placeholder with the same footprint as <ui-stat-card>, so nothing jumps when data arrives. */
@Component({
  selector: 'ui-stat-card-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Skeleton],
  host: { class: 'block rounded-card border border-line bg-surface p-5', 'aria-hidden': 'true' },
  template: `
    <ui-skeleton width="45%" />
    <div class="mt-4 flex items-end justify-between gap-3">
      <ui-skeleton width="55%" height="2.1rem" />
      <ui-skeleton shape="block" width="6rem" height="2.25rem" />
    </div>
    <ui-skeleton class="mt-4" width="35%" height="0.7rem" />
  `,
})
export class StatCardSkeleton {}

/** Column-chart placeholder: bars of varied height on a baseline. */
@Component({
  selector: 'ui-chart-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <div class="flex h-56 items-end gap-[3%] border-b border-line pl-10 pb-px">
      @for (h of bars; track $index) {
        <div class="skeleton flex-1 rounded-t-md" [style.height.%]="h"></div>
      }
    </div>
    <div class="mt-2 flex gap-[3%] pl-10">
      @for (h of bars; track $index) { <div class="skeleton h-2 flex-1 rounded"></div> }
    </div>
  `,
})
export class ChartSkeleton {
  protected readonly bars = [42, 38, 50, 48, 54, 60, 57, 64, 68, 74, 86, 96];
}

/** Rows of avatar + two text lines; use for lists, feeds and mobile table cards. */
@Component({
  selector: 'ui-list-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Skeleton],
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <ul class="divide-y divide-line">
      @for (r of rowList(); track r) {
        <li class="flex items-center gap-3 py-3.5" [class.px-5]="inset()">
          @if (avatar()) { <ui-skeleton shape="circle" [size]="36" /> }
          <div class="flex-1 space-y-2">
            <ui-skeleton [width]="r % 2 ? '50%' : '62%'" />
            <ui-skeleton [width]="r % 2 ? '30%' : '38%'" height="0.6rem" />
          </div>
          <ui-skeleton width="3.5rem" height="1.25rem" class="!rounded-full" />
        </li>
      }
    </ul>
  `,
})
export class ListSkeleton {
  readonly rows = input(4, { transform: numberAttribute });
  readonly avatar = input(true);
  readonly inset = input(false, { transform: booleanAttribute });
  protected readonly rowList = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}
