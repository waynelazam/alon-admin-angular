import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon, IconName } from './icon';

/**
 * Empty state — shown when a page, list or table has nothing in it.
 * Say what's missing and give the next step as a button.
 *
 * <ui-empty-state icon="box" title="No products yet" message="Add your first product to start taking orders.">
 *   <button class="btn btn-primary">Add product</button>
 * </ui-empty-state>
 *
 * size: 'page' (large, for whole pages) | 'inline' (inside a card or table)
 */
@Component({
  selector: 'ui-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'block' },
  template: `
    <div class="mx-auto max-w-md text-center" [class]="size() === 'page' ? 'py-16 sm:py-24 px-6' : 'py-12 px-6'">
      <!-- Picture: placeholder rows waiting to be filled, with the subject's icon on top -->
      <div class="relative mx-auto" [class]="size() === 'page' ? 'h-28 w-44' : 'h-20 w-32'" aria-hidden="true">
        <div class="absolute inset-x-0 top-0 space-y-2 rounded-control border border-dashed border-line bg-surface p-3"
          [class]="size() === 'page' ? 'h-24' : 'h-16'">
          <div class="h-2 w-3/4 rounded bg-sunken"></div>
          <div class="h-2 w-1/2 rounded bg-sunken"></div>
          @if (size() === 'page') { <div class="h-2 w-2/3 rounded bg-sunken"></div> }
        </div>
        <span class="absolute -bottom-1 left-1/2 grid -translate-x-1/2 place-items-center rounded-full ring-4 ring-surface"
          [class]="toneClass[tone()] + (size() === 'page' ? ' size-14' : ' size-11')">
          <ui-icon [name]="icon()" [size]="size() === 'page' ? 26 : 20" />
        </span>
      </div>
      <h2 class="mt-6 font-display font-semibold" [class]="size() === 'page' ? 'text-h3' : 'text-h4'">{{ title() }}</h2>
      @if (message()) { <p class="mx-auto mt-2 max-w-sm text-sm text-muted">{{ message() }}</p> }
      <div class="mt-6 flex flex-wrap justify-center gap-2 empty:hidden"><ng-content /></div>
    </div>
  `,
})
export class EmptyState {
  readonly icon = input<IconName>('box');
  readonly title = input.required<string>();
  readonly message = input<string>();
  readonly size = input<'page' | 'inline'>('inline');
  /** 'primary' for "nothing yet, create one", 'neutral' for "nothing matched", 'danger' for "couldn't load" */
  readonly tone = input<'primary' | 'neutral' | 'danger'>('primary');
  protected readonly toneClass = { primary: 'bg-primary-soft text-primary', neutral: 'bg-sunken text-muted', danger: 'bg-danger-soft text-danger' };
}
