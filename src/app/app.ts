import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme.service';
import { ToastHost } from './shared/ui';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastHost],
  template: `
    <router-outlet />
    <ui-toast-host />
  `,
})
export class App {
  // Created at startup so the saved theme applies on every page, including login
  private readonly theme = inject(ThemeService);
}
