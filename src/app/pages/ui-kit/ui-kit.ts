import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService, ToastTone } from '../../core/toast.service';
import {
  Alert, Avatar, Badge, Card, ChartSkeleton, EmptyState, Icon, ListSkeleton, Skeleton, StatCard, StatCardSkeleton,
} from '../../shared/ui';

/** Living style guide: every building block in one place. */
@Component({
  selector: 'app-ui-kit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink, Alert, Avatar, Badge, Card, ChartSkeleton, EmptyState, Icon, ListSkeleton, Skeleton, StatCard, StatCardSkeleton,
  ],
  templateUrl: './ui-kit.html',
})
export class UiKit {
  private readonly toast = inject(ToastService);

  protected readonly sections = [
    { id: 'typography', label: 'Typography' },
    { id: 'color', label: 'Color' },
    { id: 'buttons', label: 'Buttons' },
    { id: 'badges', label: 'Badges & avatars' },
    { id: 'cards', label: 'Cards' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'forms', label: 'Form fields' },
    { id: 'skeletons', label: 'Loading skeletons' },
    { id: 'tables', label: 'Tables' },
    { id: 'empty', label: 'Empty states' },
    { id: 'errors', label: 'Error pages' },
  ];

  protected readonly showReal = signal(false);

  protected readonly breakpoints = [
    { name: 'Phones (under 768px)', shows: 'Card per order: number, total, customer, date and both statuses. Tap the checkbox to select.' },
    { name: 'Tablets (768px+)', shows: 'Table with order, date, customer, payment, fulfillment and total.' },
    { name: 'Desktops (1024px+)', shows: 'Header sticks while scrolling. Email, item count and Ship button appear at 1280px; Channel at 1536px.' },
  ];

  protected readonly errors = [
    { code: '404', name: 'Page not found', when: 'Bad or old link', link: '/error/404' },
    { code: '403', name: 'No access', when: 'Role lacks permission', link: '/error/403' },
    { code: '500', name: 'Server error', when: 'Something broke on the server', link: '/error/500' },
    { code: '503', name: 'Maintenance', when: 'Planned downtime', link: '/error/503' },
  ];

  protected readonly typeScale = [
    { token: 'text-display', size: '48.8px', sample: 'Run your store', cls: 'font-display text-display font-semibold' },
    { token: 'text-h1', size: '39px', sample: 'Good morning, Andrea', cls: 'font-display text-h1 font-semibold' },
    { token: 'text-h2', size: '31.2px', sample: 'Recent orders', cls: 'font-display text-h2 font-semibold' },
    { token: 'text-h3', size: '25px', sample: 'Payout settings', cls: 'font-display text-h3 font-semibold' },
    { token: 'text-h4', size: '20px', sample: 'Best sellers', cls: 'font-display text-h4 font-semibold' },
    { token: 'text-base', size: '16px', sample: 'Orders placed before 2 PM ship the same day.', cls: 'text-base' },
    { token: 'text-sm', size: '14px', sample: 'Used for table cells, labels and secondary text.', cls: 'text-sm' },
    { token: 'text-xs', size: '12px', sample: 'Timestamps and helper captions', cls: 'text-xs text-muted' },
  ];

  /** Token names; swatches read the live CSS variables, so they follow the active theme. */
  protected readonly colors = [
    { group: 'Surfaces', items: ['canvas', 'surface', 'sunken', 'line'] },
    { group: 'Text', items: ['ink', 'ink-soft', 'muted', 'faint'] },
    { group: 'Theme', items: ['primary', 'primary-soft', 'shell', 'sun'] },
    { group: 'Status', items: ['success', 'warning', 'danger', 'success-soft'] },
  ];

  protected readonly feedPreview = [
    { icon: 'bag' as const, title: 'New order #1048', body: 'Miguel Santos ordered 3 items for ₱4,250', time: '2 min ago', read: false },
    { icon: 'check' as const, title: 'Payout sent', body: '₱182,400 was sent to your bank', time: 'Yesterday', read: true },
  ];

  jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  fire(tone: ToastTone) {
    const copy: Record<ToastTone, [string, string]> = {
      info: ['New version available', 'Reload to get the latest dashboard.'],
      success: ['Product saved', 'Abaca table runner is now live in your store.'],
      warning: ['Payout delayed', 'Your bank is closed for the holiday. Expect it on Dec 26.'],
      danger: ['Payment failed', 'Card ending 4412 was declined. Update it in Billing.'],
    };
    this.toast.show(tone, copy[tone][0], { message: copy[tone][1] });
  }

  fireUndo() {
    this.toast.show('info', '2 orders archived', {
      action: { label: 'Undo', run: () => this.toast.success('2 orders restored') },
      duration: 7000,
    });
  }
}
