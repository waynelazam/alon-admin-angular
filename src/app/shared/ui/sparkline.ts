import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Tiny trend line for KPI tiles. <ui-sparkline [data]="[4,6,5,8]" /> */
@Component({
  selector: 'ui-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" class="w-full h-full overflow-visible" preserveAspectRatio="none">
      <path [attr.d]="area()" fill="currentColor" opacity="0.1" />
      <path [attr.d]="line()" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
    </svg>
  `,
})
export class Sparkline {
  readonly data = input.required<number[]>();
  protected readonly w = 120;
  protected readonly h = 36;

  private readonly pts = computed(() => {
    const d = this.data();
    const min = Math.min(...d), max = Math.max(...d);
    const span = max - min || 1;
    return d.map((v, i) => [
      (i / (d.length - 1)) * this.w,
      this.h - 2 - ((v - min) / span) * (this.h - 4),
    ]);
  });
  protected readonly line = computed(() =>
    this.pts().map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
  );
  protected readonly area = computed(() => `${this.line()} L${this.w},${this.h} L0,${this.h} Z`);
}
