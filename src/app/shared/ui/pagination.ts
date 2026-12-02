import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { Icon } from './icon';

/**
 * <ui-pagination [total]="124" [(page)]="page" [(pageSize)]="size" />
 * Page numbers collapse with ellipses; on phones only Prev / "Page x of y" / Next show.
 */
@Component({
  selector: 'ui-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'flex flex-wrap items-center justify-between gap-3 text-sm' },
  template: `
    <div class="flex items-center gap-3 text-muted">
      <span class="tnum">
        @if (total()) { Showing {{ from() }}–{{ to() }} of {{ total() }} } @else { No results }
      </span>
      <label class="hidden sm:flex items-center gap-2">
        <span>Rows</span>
        <select class="h-8 rounded-md border border-line bg-surface px-2 text-ink tnum cursor-pointer"
          [value]="pageSize()" (change)="setSize($any($event.target).value)">
          @for (s of sizes(); track s) { <option [value]="s">{{ s }}</option> }
        </select>
      </label>
    </div>

    <nav class="flex items-center gap-1" aria-label="Pagination">
      <button type="button" class="btn btn-secondary btn-sm px-2.5" [disabled]="page() <= 1" (click)="page.set(page() - 1)">
        <ui-icon name="chevron-left" [size]="16" /> <span class="sr-only sm:not-sr-only">Previous</span>
      </button>
      <span class="sm:hidden px-2 text-muted tnum">Page {{ page() }} of {{ pages() }}</span>
      <div class="hidden sm:flex items-center gap-1">
        @for (p of numbers(); track $index) {
          @if (p === 0) {
            <span class="w-8 text-center text-faint">…</span>
          } @else {
            <button type="button" class="h-8 min-w-8 px-2 rounded-md font-semibold tnum cursor-pointer"
              [class]="p === page() ? 'bg-ink text-canvas' : 'text-ink-soft hover:bg-sunken'"
              [attr.aria-current]="p === page() ? 'page' : null" (click)="page.set(p)">{{ p }}</button>
          }
        }
      </div>
      <button type="button" class="btn btn-secondary btn-sm px-2.5" [disabled]="page() >= pages()" (click)="page.set(page() + 1)">
        <span class="sr-only sm:not-sr-only">Next</span> <ui-icon name="chevron-right" [size]="16" />
      </button>
    </nav>
  `,
})
export class Pagination {
  readonly total = input.required<number>();
  readonly page = model(1);
  readonly pageSize = model(10);
  readonly sizes = input([10, 25, 50]);

  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  protected readonly from = computed(() => (this.page() - 1) * this.pageSize() + 1);
  protected readonly to = computed(() => Math.min(this.total(), this.page() * this.pageSize()));

  /** e.g. [1, 0, 4, 5, 6, 0, 13] where 0 = ellipsis */
  protected readonly numbers = computed(() => {
    const n = this.pages(), c = this.page();
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    const set = [1, c - 1, c, c + 1, n].filter((p) => p >= 1 && p <= n);
    const uniq = [...new Set(set)].sort((a, b) => a - b);
    return uniq.flatMap((p, i) => (i && p - uniq[i - 1] > 1 ? [0, p] : [p]));
  });

  protected setSize(v: string) {
    this.pageSize.set(+v);
    this.page.set(1);
  }
}
