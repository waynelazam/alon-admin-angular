import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ThemeControls } from '../../layout/theme-controls';
import { Card } from '../../shared/ui';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Card, ThemeControls],
  template: `
    <div class="mx-auto max-w-5xl">
      <h1 class="font-display text-h1 font-semibold">Settings</h1>
      <p class="mt-1 text-muted">Changes save automatically on this device.</p>

      <ui-card class="mt-6" title="Appearance"
        subtitle="Pick a color and a mode. Every color comes in a dark version tuned for low glare.">
        <app-theme-controls layout="full" class="block max-w-full" />
      </ui-card>
    </div>
  `,
})
export class Settings {}
