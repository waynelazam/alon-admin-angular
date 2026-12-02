import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Logo } from '../../layout/logo';

interface ErrorCopy {
  code: string;
  title: string;
  message: string;
  /** Primary action */
  cta?: { label: string; link: string };
  /** Show "Try again" (reload) instead of "Go back" */
  retry?: boolean;
  hint?: string;
}

const COPY: Record<string, ErrorCopy> = {
  '404': {
    code: '404',
    title: 'This page doesn’t exist',
    message: 'The link may be old or mistyped. Check the address, or head back to the dashboard.',
    cta: { label: 'Go to dashboard', link: '/dashboard' },
  },
  '403': {
    code: '403',
    title: 'You don’t have access to this page',
    message: 'Your role doesn’t include this section. Ask a store owner to change your permissions.',
    cta: { label: 'Go to dashboard', link: '/dashboard' },
    hint: 'Signed in as a Store manager',
  },
  '500': {
    code: '500',
    title: 'Something broke on our side',
    message: 'The server hit an error while loading this page. Your data is safe. Try again in a moment.',
    cta: { label: 'Go to dashboard', link: '/dashboard' },
    retry: true,
    hint: 'Error ID: 7f3c-21ab',
  },
  '503': {
    code: '503',
    title: 'Down for scheduled maintenance',
    message: 'We’re upgrading the admin and will be back by 3:00 AM. Your storefront stays open and keeps taking orders.',
    retry: true,
    hint: 'Started 1:00 AM, Philippine time',
  },
};

/**
 * Full-screen error page. Route: /error/:code (404, 403, 500, 503). Unknown URLs land on 404.
 * Edit COPY above to change the wording.
 */
@Component({
  selector: 'app-error-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo],
  template: `
    <div class="relative flex min-h-dvh flex-col overflow-hidden bg-canvas">
      <header class="px-6 py-5 sm:px-10"><a routerLink="/dashboard" aria-label="Alon home"><app-logo /></a></header>

      <main class="flex flex-1 items-center px-6 pb-16 sm:px-10">
        <div class="mx-auto grid w-full max-w-5xl items-center gap-10 md:grid-cols-[1fr_1.1fr]">
          <!-- The code itself is the picture -->
          <div class="relative order-first select-none md:order-last" aria-hidden="true">
            <p class="font-display font-bold leading-none tracking-tighter text-ink text-[clamp(7rem,26vw,15rem)]">{{ e().code }}</p>
            <svg class="absolute -top-2 right-[8%] w-[18%] max-w-20" viewBox="-12 -12 24 24">
              <path d="M0 -10c.9 5.4 4.6 9.1 10 10-5.4.9-9.1 4.6-10 10-.9-5.4-4.6-9.1-10-10 5.4-.9 9.1-4.6 10-10z" fill="var(--color-sun)" />
            </svg>
            <div class="mt-2 h-2 w-2/3 rounded-full bg-primary"></div>
          </div>

          <div>
            <p class="text-sm font-semibold text-primary">Error {{ e().code }}</p>
            <h1 class="mt-2 font-display text-h1 font-semibold [text-wrap:balance]">{{ e().title }}</h1>
            <p class="mt-4 max-w-md text-lg text-muted">{{ e().message }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              @if (e().cta; as cta) { <a [routerLink]="cta.link" class="btn btn-primary btn-lg">{{ cta.label }}</a> }
              @if (e().retry) {
                <button type="button" class="btn btn-lg" [class]="e().cta ? 'btn-secondary' : 'btn-primary'" (click)="reload()">Try again</button>
              } @else {
                <button type="button" class="btn btn-secondary btn-lg" (click)="back()">Go back</button>
              }
            </div>
            @if (e().hint) { <p class="mt-6 text-[13px] text-faint tnum">{{ e().hint }}</p> }
          </div>
        </div>
      </main>
    </div>
  `,
})
export class ErrorPage {
  private readonly location = inject(Location);
  private readonly code = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('code') ?? '404')), {
    initialValue: '404',
  });
  protected readonly e = computed(() => COPY[this.code()] ?? COPY['404']);

  back() { this.location.back(); }
  reload() { location.reload(); }
}
