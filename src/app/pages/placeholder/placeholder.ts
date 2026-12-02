import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast.service';
import { EmptyState } from '../../shared/ui';
import { EmptyPageData } from './empty-pages';

/** Whole-page empty state. Copy comes from route data (see empty-pages.ts). */
@Component({
  selector: 'app-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmptyState, RouterLink],
  template: `
    <div class="mx-auto max-w-7xl">
      <h1 class="font-display text-h1 font-semibold">{{ d.title }}</h1>
      <div class="mt-6 rounded-card border border-line bg-surface">
        <ui-empty-state size="page" [icon]="d.icon" [title]="d.emptyTitle" [message]="d.message">
          @switch (d.path) {
            @case ('reports') { <a routerLink="/dashboard" class="btn btn-primary">{{ d.cta }}</a> }
            @case ('settings') { <a routerLink="/ui-kit" class="btn btn-primary">{{ d.cta }}</a> }
            @default { <button type="button" class="btn btn-primary" (click)="act(d.cta)">{{ d.cta }}</button> }
          }
          @if (d.secondary) {
            <button type="button" class="btn btn-secondary" (click)="act(d.secondary)">{{ d.secondary }}</button>
          }
        </ui-empty-state>
      </div>
    </div>
  `,
})
export class Placeholder {
  private readonly toast = inject(ToastService);
  protected readonly d = inject(ActivatedRoute).snapshot.data as EmptyPageData;

  act(label: string) {
    this.toast.info(`${label} isn’t wired up yet`, { message: 'Connect this button to your form or API.' });
  }
}
