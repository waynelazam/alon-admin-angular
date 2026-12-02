import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ACCENTS, Accent, Mode, ThemeService } from '../core/theme.service';
import { Icon, IconName } from '../shared/ui';

const MODES: { id: Mode; label: string; icon: IconName }[] = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'monitor' },
];

/**
 * Theme picker. 'compact' for the top-bar popover, 'full' for Settings (with light + dark previews).
 */
@Component({
  selector: 'app-theme-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <!-- Mode -->
    <fieldset>
      <legend class="text-sm font-semibold" [class.mb-2]="layout() === 'compact'" [class.mb-3]="layout() === 'full'">Appearance</legend>
      <div class="grid grid-cols-3 gap-1 rounded-control bg-sunken p-1" role="radiogroup" aria-label="Appearance">
        @for (m of modes; track m.id) {
          <button type="button" role="radio" [attr.aria-checked]="theme.mode() === m.id" (click)="theme.setMode(m.id)"
            class="flex items-center justify-center gap-1.5 rounded-md text-[13px] font-semibold cursor-pointer"
            [class]="(layout() === 'full' ? 'h-10 ' : 'h-8 ') + (theme.mode() === m.id ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink')">
            <ui-icon [name]="m.icon" [size]="15" [stroke]="2" /> {{ m.label }}
          </button>
        }
      </div>
      @if (theme.mode() === 'system') {
        <p class="mt-2 text-xs text-muted">Following your device: {{ theme.isDark() ? 'dark' : 'light' }} right now.</p>
      }
    </fieldset>

    <!-- Accent -->
    <fieldset class="mt-5">
      <legend class="text-sm font-semibold mb-2">Theme color</legend>

      @if (layout() === 'compact') {
        <div class="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme color">
          @for (a of accents; track a.id) {
            <button type="button" role="radio" [attr.aria-checked]="theme.accent() === a.id" (click)="theme.setAccent(a.id)"
              class="flex flex-col items-center gap-1.5 rounded-control py-2 text-xs font-medium cursor-pointer hover:bg-sunken"
              [class]="theme.accent() === a.id ? 'text-ink bg-sunken' : 'text-muted'">
              <span class="grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-surface"
                [class]="theme.accent() === a.id ? 'ring-2 ring-ink/70' : ''"
                [style.background]="swatch(a)">
                @if (theme.accent() === a.id) { <ui-icon name="check" [size]="16" [stroke]="2.5" class="text-on-primary" /> }
              </span>
              {{ a.name }}
            </button>
          }
        </div>
      } @else {
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="radiogroup" aria-label="Theme color">
          @for (a of accents; track a.id) {
            <button type="button" role="radio" [attr.aria-checked]="theme.accent() === a.id" (click)="theme.setAccent(a.id)"
              class="group overflow-hidden rounded-card border-2 bg-surface text-left cursor-pointer transition-colors"
              [class]="theme.accent() === a.id ? 'border-primary' : 'border-line hover:border-faint'">
              <!-- Light and dark previews side by side -->
              <div class="grid grid-cols-2" aria-hidden="true">
                @for (dark of [false, true]; track dark) {
                  <div class="flex h-24 gap-1.5 p-2.5" [style.background]="dark ? '#12161d' : '#f3f5f8'">
                    <div class="w-4 rounded" [style.background]="shellFor(a, dark)">
                      <div class="mx-auto mt-1.5 h-1 w-2 rounded-full" style="background: #e9bb4f"></div>
                    </div>
                    <div class="flex flex-1 flex-col gap-1.5 rounded p-2" [style.background]="dark ? '#191e27' : '#ffffff'">
                      <div class="h-1.5 w-3/4 rounded-full" [style.background]="dark ? '#3a4250' : '#dde2ea'"></div>
                      <div class="h-1.5 w-1/2 rounded-full" [style.background]="dark ? '#3a4250' : '#dde2ea'"></div>
                      <div class="mt-auto flex items-end gap-1">
                        @for (h of [40, 65, 50, 85]; track $index) {
                          <div class="w-2 rounded-t-sm" [style.height.%]="h" [style.min-height.px]="h / 4"
                            [style.background]="dark ? a.dark : a.light"></div>
                        }
                        <div class="ml-auto h-3 w-7 rounded-sm" [style.background]="dark ? a.dark : a.light"></div>
                      </div>
                    </div>
                  </div>
                }
              </div>
              <div class="flex items-center gap-3 border-t border-line px-4 py-3">
                <span class="size-4 shrink-0 rounded-full" [style.background]="swatch(a)"></span>
                <span class="min-w-0 flex-1">
                  <span class="block text-sm font-semibold">{{ a.name }}</span>
                  <span class="block text-xs text-muted">{{ a.description }}</span>
                </span>
                @if (theme.accent() === a.id) { <ui-icon name="check-circle" [size]="18" class="text-primary" /> }
              </div>
            </button>
          }
        </div>
      }
    </fieldset>
  `,
})
export class ThemeControls {
  protected readonly theme = inject(ThemeService);
  readonly layout = input<'compact' | 'full'>('compact');
  protected readonly accents = ACCENTS;
  protected readonly modes = MODES;

  /** Swatch in the shade that matches the current mode */
  protected swatch(a: Accent) {
    return this.theme.isDark() ? a.dark : a.light;
  }

  /** Mirrors --color-shell in styles.css for the preview */
  protected shellFor(a: Accent, dark: boolean) {
    return dark ? `color-mix(in oklab, ${a.dark} 9%, #0d1117)` : `color-mix(in oklab, ${a.light} 16%, #151a24)`;
  }
}
