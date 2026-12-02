import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { EMPTY_PAGES } from './pages/placeholder/empty-pages';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in | Alon',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Dashboard | Alon', loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'orders', title: 'Orders | Alon', loadComponent: () => import('./pages/orders/orders').then((m) => m.Orders) },
      { path: 'settings', title: 'Settings | Alon', loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings) },
      { path: 'ui-kit', title: 'UI kit | Alon', loadComponent: () => import('./pages/ui-kit/ui-kit').then((m) => m.UiKit) },
      // Empty pages: each section shows its own "nothing here yet" state until you build it
      ...EMPTY_PAGES.map((page) => ({
        path: page.path,
        title: `${page.title} | Alon`,
        data: page,
        loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.Placeholder),
      })),
    ],
  },
  {
    path: 'error/:code',
    title: 'Error | Alon',
    loadComponent: () => import('./pages/error/error-page').then((m) => m.ErrorPage),
  },
  // Anything unknown shows the 404 page (URL is kept so people can see what they typed)
  { path: '**', title: 'Page not found | Alon', loadComponent: () => import('./pages/error/error-page').then((m) => m.ErrorPage) },
];
