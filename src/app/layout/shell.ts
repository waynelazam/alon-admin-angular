import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { NotificationsService } from '../core/notifications.service';
import { ToastService } from '../core/toast.service';
import { Avatar, Icon, IconName } from '../shared/ui';
import { Logo } from './logo';
import { ThemeControls } from './theme-controls';

interface NavItem { label: string; icon: IconName; path: string; count?: number }

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, RouterOutlet, RouterLink, RouterLinkActive, Icon, Avatar, Logo, ThemeControls],
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly feed = inject(NotificationsService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly navOpen = signal(false);
  protected readonly bellOpen = signal(false);
  protected readonly userOpen = signal(false);
  protected readonly themeOpen = signal(false);
  private readonly themeRef = viewChild<ElementRef>('themeMenu');
  private readonly bellRef = viewChild<ElementRef>('bell');
  private readonly userRef = viewChild<ElementRef>('userMenu');

  protected readonly main: NavItem[] = [
    { label: 'Dashboard', icon: 'home', path: '/dashboard' },
    { label: 'Orders', icon: 'bag', path: '/orders', count: 6 },
    { label: 'Products', icon: 'box', path: '/products' },
    { label: 'Customers', icon: 'users', path: '/customers' },
    { label: 'Reports', icon: 'chart', path: '/reports' },
  ];
  protected readonly system: NavItem[] = [
    { label: 'UI kit', icon: 'layers', path: '/ui-kit' },
    { label: 'Settings', icon: 'settings', path: '/settings' },
  ];

  signOut() {
    this.auth.signOut();
    this.router.navigateByUrl('/login');
    this.toast.info('Signed out', { message: 'See you next time.' });
  }

  // Close menus on outside click / Escape
  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    const t = e.target as Node;
    if (!this.bellRef()?.nativeElement.contains(t)) this.bellOpen.set(false);
    if (!this.userRef()?.nativeElement.contains(t)) this.userOpen.set(false);
    if (!this.themeRef()?.nativeElement.contains(t)) this.themeOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.bellOpen.set(false);
    this.userOpen.set(false);
    this.themeOpen.set(false);
    this.navOpen.set(false);
  }
}
