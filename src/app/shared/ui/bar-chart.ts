import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export interface BarDatum {
  label: string;
  value: number;
}

/**
 * Single-series column chart with hover tooltip. Dependency-free SVG.
 * <ui-bar-chart [data]="rows" [format]="peso" />
 */
@Component({
  selector: 'ui-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block relative' },
  template: `
    <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="w-full h-auto" role="img" [attr.aria-label]="ariaLabel()"
      (mouseleave)="active.set(null)">
      <!-- recessive grid -->
      @for (g of grid(); track g.y) {
        <line [attr.x1]="PAD_L" [attr.x2]="W" [attr.y1]="g.y" [attr.y2]="g.y" stroke="var(--color-line)" stroke-width="1" />
        <text [attr.x]="PAD_L - 8" [attr.y]="g.y + 4" text-anchor="end" class="fill-faint text-[11px] tnum">{{ g.label }}</text>
      }
      @for (b of bars(); track b.label; let i = $index) {
        <g (mouseenter)="active.set(i)" (focus)="active.set(i)" (blur)="active.set(null)" tabindex="0"
          [attr.aria-label]="b.label + ': ' + format()(b.value)" class="outline-none cursor-default">
          <!-- hit target larger than the mark -->
          <rect [attr.x]="b.slotX" [attr.y]="PAD_T" [attr.width]="b.slotW" [attr.height]="plotH" fill="transparent" />
          @if (active() === i) {
            <rect [attr.x]="b.slotX" [attr.y]="PAD_T" [attr.width]="b.slotW" [attr.height]="plotH" fill="var(--color-sunken)" rx="6" />
          }
          <path [attr.d]="b.path" [attr.fill]="active() === null || active() === i ? 'var(--color-primary)' : 'color-mix(in oklab, var(--color-primary) 38%, var(--color-surface))'" />
          <text [attr.x]="b.cx" [attr.y]="H - 6" text-anchor="middle" class="fill-muted text-[11px]">{{ b.label }}</text>
        </g>
      }
    </svg>
    @if (active() !== null) {
      @let b = bars()[active()!];
      <div class="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg bg-shell px-3 py-2 text-white shadow-float"
        [style.left.%]="(b.cx / W) * 100" [style.top.%]="(b.y / H) * 100 - 2">
        <p class="text-[11px] text-white/65">{{ b.label }}</p>
        <p class="text-sm font-semibold tnum">{{ format()(b.value) }}</p>
      </div>
    }
  `,
})
export class BarChart {
  readonly data = input.required<BarDatum[]>();
  readonly format = input<(v: number) => string>((v) => v.toLocaleString());
  readonly ariaLabel = input('Bar chart');

  protected readonly W = 640;
  protected readonly H = 240;
  protected readonly PAD_L = 44;
  protected readonly PAD_T = 12;
  protected readonly PAD_B = 26;
  protected readonly plotH = this.H - this.PAD_T - this.PAD_B;
  protected readonly active = signal<number | null>(null);

  private readonly max = computed(() => {
    const m = Math.max(...this.data().map((d) => d.value));
    // round up to a "nice" ceiling: 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 × 10^n
    const mag = Math.pow(10, Math.floor(Math.log10(m)));
    const nice = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * mag >= m)!;
    return nice * mag;
  });

  protected readonly grid = computed(() =>
    [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: this.PAD_T + this.plotH * (1 - f),
      label: compact(this.max() * f),
    })),
  );

  protected readonly bars = computed(() => {
    const d = this.data();
    const slotW = (this.W - this.PAD_L) / d.length;
    const barW = Math.min(28, slotW * 0.56);
    const base = this.PAD_T + this.plotH;
    return d.map((row, i) => {
      const slotX = this.PAD_L + i * slotW;
      const cx = slotX + slotW / 2;
      const h = Math.max(2, (row.value / this.max()) * this.plotH);
      const x = cx - barW / 2, y = base - h, r = Math.min(4, h);
      // rounded top corners only; bar stays anchored to the baseline
      const path = `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${base} Z`;
      return { ...row, slotX, slotW, cx, y, path };
    });
  });
}

function compact(v: number) {
  return Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v);
}
