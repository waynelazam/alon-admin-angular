# Alon Admin — Angular + Tailwind template

Admin dashboard starter with a login screen, app shell, dashboard and a living UI kit.
Angular 22 (standalone components, signals, new control flow) and Tailwind CSS v4.

**Live demo:** https://waynelazam.github.io/alon-admin-angular/. Sign in with any email and a 6+ character password.

## Deploy to GitHub Pages

This repo ships with `.github/workflows/deploy.yml`. On every push to `main` it installs, builds and publishes the site.

1. Push this repo to GitHub as **`alon-admin-angular`** (any name works; the workflow reads it).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` (or run the workflow from the Actions tab). The site appears at `https://waynelazam.github.io/alon-admin-angular/`.

## Run it

```bash
npm install
npm start          # http://localhost:4200  — sign in with any email + 6-char password
npm run build      # static files in dist/alon-admin-angular/browser
```

## What's inside

```
src/
  styles.css                 Design tokens (@theme) + .btn / .field-* classes
  app/
    app.routes.ts            /login, then guarded shell: /dashboard, /ui-kit, placeholders
    core/
      auth.service.ts        Mock sign-in (swap for your API)
      auth.guard.ts          Redirects signed-out users to /login
      toast.service.ts       toast.success('Saved', { message, action, duration })
      notifications.service.ts  Bell feed + unread count
      orders.api.ts          Mock paged/sorted/filtered orders endpoint (swap for HttpClient)
    layout/
      shell.ts / shell.html  Sidebar, top bar, search, notification + user menus
      logo.ts
    pages/
      login/                 Reactive form, validation, show/hide password, loading + error states
      dashboard/             KPI tiles, revenue chart, goal card, orders table, best sellers
      orders/                Full data table: search, status tabs, sort, select + bulk actions, pagination,
                             skeleton rows, empty / no-match / error states; cards on phones
      error/                 Full-screen 404, 403, 500, 503 pages (/error/:code, unknown URLs → 404)
      ui-kit/                Typography, color, buttons, badges, cards, notifications, forms,
                             skeletons, tables, empty states, error pages
      placeholder/           Whole-page empty states (copy in empty-pages.ts)
    shared/ui/               Reusable building blocks
      card.ts                <ui-card title subtitle variant="surface|sunken|ink" [padded]>
      stat-card.ts           <ui-stat-card label value [delta] [trend] invert>
      bar-chart.ts           <ui-bar-chart [data] [format]>  (dependency-free SVG, hover tooltips)
      sparkline.ts           <ui-sparkline [data]>
      alert.ts               <ui-alert tone title dismissible>  inline notification
      toast-host.ts          <ui-toast-host />  (already in app.ts)
      badge.ts               <ui-badge tone dot>
      avatar.ts              <ui-avatar name size src>
      icon.ts                <ui-icon name size>  — add icons to the ICONS map
      skeleton.ts            <ui-skeleton shape width height>, <ui-stat-card-skeleton>,
                             <ui-chart-skeleton>, <ui-list-skeleton rows inset>
      pagination.ts          <ui-pagination [total] [(page)] [(pageSize)]>
      empty-state.ts         <ui-empty-state icon title message size tone>  + projected buttons
```

## Color themes and dark mode

Six accent themes (Cobalt, Lagoon, Fern, Ube, Rosewood, Graphite), each with a light and dark version.
Pick one from the palette button in the top bar or from **Settings → Appearance**. The choice is saved in
`localStorage`, and a small script in `index.html` applies it before the app loads, so the screen never flashes white.

- `core/theme.service.ts` keeps `accent` and `mode` (`light` | `dark` | `system`) as signals and writes
  `data-accent` / `data-mode` on `<html>`.
- `styles.css` does the rest. Each theme only sets `--color-primary`. Soft tints, hover shades and the
  dark `shell` color (sidebar, toasts, highlight card) are mixed from it with `color-mix()`.
- **Add a theme:** add one line for light and one for dark in `styles.css`, plus an entry in `ACCENTS`.
- Every accent keeps at least 5.9:1 contrast for text and buttons in both modes. Dark mode uses blue-grey
  surfaces (not black) and off-white text (not pure white) to cut glare.

## Re-skinning

Everything visual comes from the `@theme` block in `src/styles.css`:
colors (`--color-*`), fonts (`--font-display`, `--font-sans`), radii and type scale.
Fonts are self-hosted via `@fontsource-variable/*`; swap the imports at the top to change them.

## Notifications — when to use which

| Kind | Use for | API |
|---|---|---|
| Inline alert | Something on this page needs attention | `<ui-alert tone="warning" title="…">` |
| Toast | Result of an action the user just took (with optional Undo) | `inject(ToastService).success(...)` |
| Bell feed | Things that happened while the user was away | `NotificationsService` |

## Responsive behaviour

| Width | Layout |
|---|---|
| < 640px | Sidebar becomes a slide-out menu; grids stack; dashboard orders become a list |
| < 768px | Orders table becomes one card per order; pagination shows Prev / Page x of y / Next |
| 768px+ | Orders table with core columns |
| 1024px+ | Fixed sidebar; sticky table header |
| 1280px+ | Table adds email, item count, Ship button; dashboard uses 3-column grid |
| 1536px+ | Table adds Channel column |

## Loading, empty and error states

- **Loading:** swap content for its skeleton while `loading()` / `resource.isLoading()` is true.
  Skeletons match the real layout so nothing shifts. The sweep animation turns off with reduced motion.
- **Empty (nothing yet):** `<ui-empty-state>` with a create action (blue).
- **Empty (no matches):** `tone="neutral"` with a "Clear search" action.
- **Error:** `tone="danger"` with "Try again" for a failed section; full pages at `/error/404|403|500|503`.
- Preview the Orders states with `#/orders?demo=empty` and `#/orders?demo=error` (remove the `demo` param handling in your app).

## Routing note

`app.config.ts` uses `withHashLocation()` so the build runs on any static host.
Remove it if your server rewrites unknown paths to `index.html`.
