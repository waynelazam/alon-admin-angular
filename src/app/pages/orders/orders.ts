import { ChangeDetectionStrategy, Component, computed, effect, inject, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { DemoMode, Fulfillment, Order, OrderPage, OrderQuery, OrdersApi, PaymentStatus, SortKey } from '../../core/orders.api';
import { ToastService } from '../../core/toast.service';
import { Avatar, Badge, BadgeTone, EmptyState, Icon, ListSkeleton, Pagination, Skeleton } from '../../shared/ui';

const PAY_TONE: Record<PaymentStatus, BadgeTone> = { Paid: 'neutral', Pending: 'warning', Refunded: 'danger' };
const FUL_TONE: Record<Fulfillment, BadgeTone> = { Unfulfilled: 'warning', Shipped: 'primary', Delivered: 'neutral' };

/**
 * Orders — full data table.
 * Large screens: table with sortable columns, sticky header, row selection and bulk actions.
 * Tablets: same table with fewer columns. Phones: each row becomes a card.
 */
@Component({
  selector: 'app-orders',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Avatar, Badge, EmptyState, Icon, ListSkeleton, Pagination, Skeleton],
  templateUrl: './orders.html',
})
export class Orders {
  private readonly api = inject(OrdersApi);
  private readonly toast = inject(ToastService);

  protected readonly tabs = ['All', 'Unfulfilled', 'Shipped', 'Delivered', 'Refunded'] as const;
  protected readonly payTone = (s: PaymentStatus) => PAY_TONE[s];
  protected readonly fulTone = (s: Fulfillment) => FUL_TONE[s];

  // ---- query state ----
  /** What's typed in the box (instant) vs. what's sent to the API (debounced). */
  protected readonly searchText = signal('');
  protected readonly search = signal('');
  protected readonly status = signal<OrderQuery['status']>('All');
  protected readonly sort = signal<SortKey>('date');
  protected readonly dir = signal<'asc' | 'desc'>('desc');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);

  /** ?demo=empty or ?demo=error previews those states (links in the UI kit). Remove in your app. */
  protected readonly demo = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((p) => (p.get('demo') as DemoMode) ?? 'normal')),
    { initialValue: 'normal' as DemoMode },
  );

  private readonly query = computed<OrderQuery>(() => ({
    search: this.search(), status: this.status(), sort: this.sort(), dir: this.dir(),
    page: this.page(), pageSize: this.pageSize(),
  }));

  // ---- data ----
  protected readonly data = resource({
    params: () => ({ q: this.query(), demo: this.demo() }),
    loader: ({ params, abortSignal }) => this.api.list(params.q, abortSignal, params.demo),
  });

  /** Keep the last good result so counts and totals don't blink while the next page loads. */
  private readonly last = signal<OrderPage | null>(null);
  protected readonly rows = computed(() => (this.data.hasValue() ? this.data.value().rows : []));
  protected readonly loaded = computed(() => this.last() !== null);
  protected readonly total = computed(() => this.last()?.total ?? 0);
  protected readonly counts = computed(() => this.last()?.counts);
  /** Store has no orders at all (not just filtered out) */
  protected readonly noOrdersYet = computed(() => this.counts()?.All === 0 && !this.search());

  /** Copy for a status tab with nothing in it */
  protected readonly emptyTab: Record<OrderQuery['status'], { title: string; message: string }> = {
    All: { title: 'No orders', message: '' },
    Unfulfilled: { title: 'You’re all caught up', message: 'Every paid order has shipped. New orders will show up here.' },
    Shipped: { title: 'Nothing in transit', message: 'Orders you mark as shipped appear here until they’re delivered.' },
    Delivered: { title: 'No delivered orders yet', message: 'Orders move here once the courier confirms delivery.' },
    Refunded: { title: 'No refunds', message: 'Refunded orders will be listed here.' },
  };

  protected readonly skeletonRows = computed(() => Array.from({ length: Math.min(this.pageSize(), 10) }, (_, i) => i));

  // ---- selection ----
  protected readonly selected = signal<ReadonlySet<number>>(new Set());
  protected readonly allOnPage = computed(() => this.rows().length > 0 && this.rows().every((o) => this.selected().has(o.id)));
  protected readonly someOnPage = computed(() => !this.allOnPage() && this.rows().some((o) => this.selected().has(o.id)));

  constructor() {
    effect(() => { if (this.data.hasValue()) this.last.set(this.data.value()); });
  }

  // ---- actions ----
  private searchTimer?: ReturnType<typeof setTimeout>;
  onSearch(value: string) {
    this.searchText.set(value);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.search.set(value); this.page.set(1); }, 300);
  }

  setStatus(s: OrderQuery['status']) {
    this.status.set(s);
    this.page.set(1);
    this.selected.set(new Set());
  }

  sortBy(key: SortKey) {
    if (this.sort() === key) this.dir.set(this.dir() === 'asc' ? 'desc' : 'asc');
    else { this.sort.set(key); this.dir.set(key === 'customer' || key === 'number' ? 'asc' : 'desc'); }
    this.page.set(1);
  }

  ariaSort(key: SortKey) {
    return this.sort() === key ? (this.dir() === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  toggle(id: number) {
    const next = new Set(this.selected());
    next.has(id) ? next.delete(id) : next.add(id);
    this.selected.set(next);
  }

  toggleAll() {
    const next = new Set(this.selected());
    const all = this.allOnPage();
    this.rows().forEach((o) => (all ? next.delete(o.id) : next.add(o.id)));
    this.selected.set(next);
  }

  clearSelection() {
    this.selected.set(new Set());
  }

  clearFilters() {
    this.searchText.set('');
    this.search.set('');
    this.setStatus('All');
  }

  async shipSelected() {
    const ids = [...this.selected()];
    await this.api.markShipped(ids);
    this.selected.set(new Set());
    this.data.reload();
    this.toast.success(`${ids.length} ${ids.length === 1 ? 'order' : 'orders'} marked as shipped`);
  }

  async shipOne(o: Order) {
    await this.api.markShipped([o.id]);
    this.data.reload();
    this.toast.success(`Order ${o.number} marked as shipped`);
  }

  copyStoreLink() {
    navigator.clipboard?.writeText('https://alonstore.ph').catch(() => {});
    this.toast.success('Store link copied', { message: 'alonstore.ph is ready to paste.' });
  }

  exportSelected() {
    const n = this.selected().size || this.total();
    this.toast.success('Export ready', { message: `${n} orders saved to orders.csv.` });
  }

  peso(v: number) {
    return '₱' + v.toLocaleString('en-PH');
  }

  when(d: Date) {
    const now = new Date();
    const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
    const time = d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
    if (days === 0) return `Today, ${time}`;
    if (days === 1) return `Yesterday, ${time}`;
    return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
  }
}
