import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

// Muted fills so a list of avatars never competes with status colors
const FILLS = ['#dfe6fb', '#fdecc4', '#d9efe6', '#f3dfe9', '#e3e0f7', '#dcebf4'];

/** <ui-avatar name="Andrea Reyes" size="md" /> — initials avatar; pass src for a photo. */
@Component({
  selector: 'ui-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-grid place-items-center shrink-0 rounded-full overflow-hidden font-semibold text-ink',
    '[style.background]': 'fill()',
    '[class]': 'sizeClass()',
  },
  template: `
    @if (src()) { <img [src]="src()" [alt]="name()" class="size-full object-cover" /> }
    @else { <span>{{ initials() }}</span> }
  `,
})
export class Avatar {
  readonly name = input.required<string>();
  readonly src = input<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  protected readonly initials = computed(() =>
    this.name().split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase(),
  );
  protected readonly fill = computed(() => {
    const hash = [...this.name()].reduce((a, c) => a + c.charCodeAt(0), 0);
    // Full pastel in light mode; in dark mode --avatar-tint drops so it blends into the surface
    return `color-mix(in oklab, ${FILLS[hash % FILLS.length]} var(--avatar-tint, 100%), var(--color-surface))`;
  });
  protected readonly sizeClass = computed(
    () => ({ sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-base' })[this.size()],
  );
}
