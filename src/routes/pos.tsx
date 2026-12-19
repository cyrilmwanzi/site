import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  Minus,
  PauseCircle,
  Plus,
  Quote,
  ReceiptText,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useMemo, useRef, useState} from 'react';
import {PosReleaseCard} from '@/components/AppDownloads';
import {RevealBlock, SCACE_EASE, SCACE_SPRING} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick, useTrackSectionView} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import type {PosCatalogItem} from '@/lib/types';
import {SEED_POS_PAGE, SEED_SITE_SETTINGS, SEED_SUITE_DATA} from '@/sanity/seed';
import {getSuiteDataFn} from '@/server/cms.functions';
import {FALLBACK_APP_RELEASES} from '@/server/releases';

export const Route = createFileRoute('/pos')({
  loader: () => getSuiteDataFn({data: {routePath: '/pos'}}),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    const posPage = loaderData?.posPage ?? SEED_POS_PAGE;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo ?? posPage.seo,
      settings,
      fallbackTitle: 'Scace POS Register — M-Pesa STK & KRA eTIMS Checkout',
      fallbackDescription:
        'Sub-second retail counter POS with synchronous M-Pesa Daraja STK Push, inline KRA eTIMS fiscal signing, and real-time multi-branch stock deduction.',
      path: '/pos',
      jsonLd: [
        buildOrganizationJsonLd(settings),
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Solutions', path: '/solutions'},
            {name: 'Scace POS', path: '/pos'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: PosRegisterPage,
});

interface CartLine {
  item: PosCatalogItem;
  qty: number;
}

type PaymentMethod = 'mpesa_stk' | 'cash' | 'card';
type MobilePosView = 'catalog' | 'ticket';

interface CompletedLedgerEvent {
  receiptCode: string;
  methodLabel: string;
  totalKsh: number;
  unitsSold: number;
  timestamp: string;
}

function formatKsh(value: number): string {
  return `Ksh ${value.toLocaleString('en-KE')}`;
}

let receiptCounter = 100042;
function createReceiptCode(): string {
  receiptCounter += 1;
  return `eTIMS-CU-${receiptCounter}`;
}

function PosRegisterPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const posPage = loaderData?.posPage ?? SEED_POS_PAGE;
  const hidden = posPage.hiddenSections ?? {};
  const posCatalog = Array.isArray(loaderData?.suite?.posCatalog)
    ? loaderData.suite.posCatalog
    : SEED_SUITE_DATA.posCatalog;
  const releases = loaderData?.releases ?? FALLBACK_APP_RELEASES;

  const sandboxRef = useRef<HTMLElement | null>(null);
  const proofRef = useRef<HTMLElement | null>(null);
  useTrackSectionView(sandboxRef, 'pos_interactive_terminal', 'POS Interactive Counter Sandbox');
  useTrackSectionView(proofRef, 'pos_conversion_proof', 'POS Value Proof & Trial CTA');

  const [mobileView, setMobileView] = useState<MobilePosView>('catalog');
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa_stk');
  const [cashTendered, setCashTendered] = useState<number>(3000);
  const [cart, setCart] = useState<CartLine[]>(() => {
    const initial: CartLine[] = [];
    if (posCatalog[0]) {
      initial.push({item: posCatalog[0], qty: 2});
    }
    if (posCatalog[2]) {
      initial.push({item: posCatalog[2], qty: 1});
    }
    return initial;
  });
  const [heldOrders, setHeldOrders] = useState<Array<{id: string; lines: CartLine[]}>>([]);
  const [phoneNumber, setPhoneNumber] = useState('0712 409 419');
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const [recentEvents, setRecentEvents] = useState<CompletedLedgerEvent[]>([
    {
      receiptCode: 'eTIMS-CU-100041',
      methodLabel: 'M-Pesa STK',
      totalKsh: 2150,
      unitsSold: 3,
      timestamp: '10:42',
    },
  ]);

  const categories = ['All', 'Bakery', 'Beverages', 'Groceries', 'Packaging'];

  const cartQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const line of cart) {
      map[line.item.id] = line.qty;
    }
    return map;
  }, [cart]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posCatalog.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const qOk = !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, posCatalog, search]);

  const subtotal = cart.reduce((sum, line) => sum + line.item.priceKsh * line.qty, 0);
  const totalUnits = cart.reduce((sum, line) => sum + line.qty, 0);
  const vatIncluded = Math.round(subtotal * (16 / 116));
  const changeDue = Math.max(0, cashTendered - subtotal);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    trackEvent('pos_category_selected', {category: cat});
  };

  const addToCart = (product: PosCatalogItem) => {
    setReceiptCode(null);
    trackEvent('pos_item_added', {
      sku: product.sku,
      name: product.name,
      category: product.category,
      priceKsh: product.priceKsh,
    });
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === product.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === product.id ? {...line, qty: line.qty + 1} : line,
        );
      }
      return [...prev, {item: product, qty: 1}];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    trackEvent('pos_qty_updated', {productId, delta});
    setCart((prev) =>
      prev
        .map((line) => (line.item.id === productId ? {...line, qty: line.qty + delta} : line))
        .filter((line) => line.qty > 0),
    );
  };

  const holdCurrentOrder = () => {
    if (cart.length === 0) {
      return;
    }
    const holdId = `HOLD-${heldOrders.length + 1}`;
    trackEvent('pos_order_held', {
      holdId,
      itemCount: cart.length,
      totalKsh: subtotal,
    });
    setHeldOrders((prev) => [{id: holdId, lines: cart}, ...prev]);
    setCart([]);
  };

  const resumeHeldOrder = (holdId: string) => {
    const target = heldOrders.find((h) => h.id === holdId);
    if (!target) {
      return;
    }
    trackEvent('pos_order_resumed', {
      holdId,
      itemCount: target.lines.length,
    });
    setCart(target.lines);
    setHeldOrders((prev) => prev.filter((h) => h.id !== holdId));
  };

  const completePayment = () => {
    if (cart.length === 0) {
      return;
    }
    if (paymentMethod === 'cash' && cashTendered < subtotal) {
      return;
    }
    const generatedReceipt = createReceiptCode();
    const methodLabel =
      paymentMethod === 'mpesa_stk'
        ? 'M-Pesa STK'
        : paymentMethod === 'cash'
          ? 'Cash'
          : 'Card / PDQ';

    trackEvent('pos_checkout_completed', {
      method: paymentMethod,
      itemCount: cart.length,
      unitsSold: totalUnits,
      totalKsh: subtotal,
      receiptCode: generatedReceipt,
    });

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setRecentEvents((prev) => [
      {
        receiptCode: generatedReceipt,
        methodLabel,
        totalKsh: subtotal,
        unitsSold: totalUnits,
        timestamp: timeStr,
      },
      ...prev.slice(0, 2),
    ]);
    setReceiptCode(generatedReceipt);
    setCart([]);
  };

  const scrollToSandbox = () => {
    trackEvent('pos_jump_to_sandbox', {source: 'hero_secondary_cta'});
    sandboxRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Enterprise Product Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 pt-8 pb-10 sm:px-8 sm:pt-12 sm:pb-14 lg:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <RevealBlock immediate className="flex flex-col justify-center gap-5 lg:col-span-6">
            <div className="font-label text-label-sm text-brand-forest flex flex-wrap items-center gap-2 tracking-wide">
              <Link
                to="/solutions"
                onClick={() =>
                  trackNavigationClick({
                    label: 'Solutions',
                    destination: '/solutions',
                    area: 'hero',
                  })
                }
                className="font-semibold hover:underline"
              >
                Scace Solutions
              </Link>
              <span aria-hidden="true" className="text-brand-border-dark/40">
                ·
              </span>
              <span>{posPage.heroEyebrow}</span>
            </div>

            <h1 className="font-headline text-brand-ink text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:text-[2.625rem] lg:text-[3rem]">
              {posPage.heroHeadlinePrefix}{' '}
              <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                {posPage.heroHeadlineAccent}
              </span>{' '}
              {posPage.heroHeadlineSuffix}
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[56ch] leading-relaxed text-pretty">
              {posPage.heroDescription}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <SmartLink
                href={posPage.primaryCtaTo}
                onClick={() => {
                  trackEvent('cta_clicked', {
                    source: 'pos_hero',
                    label: posPage.primaryCtaLabel,
                  });
                  trackNavigationClick({
                    label: posPage.primaryCtaLabel,
                    destination: posPage.primaryCtaTo,
                    area: 'hero',
                  });
                }}
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
              >
                <span>{posPage.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </SmartLink>
              {posPage.secondaryCtaTo.startsWith('#') ? (
                <button
                  type="button"
                  onClick={scrollToSandbox}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  {posPage.secondaryCtaLabel}
                </button>
              ) : (
                <SmartLink
                  href={posPage.secondaryCtaTo}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  {posPage.secondaryCtaLabel}
                </SmartLink>
              )}
            </div>

            <div className="font-body text-body-sm text-brand-ink-muted border-brand-border/70 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t pt-4">
              {(posPage.trustItems.length > 0 ? posPage.trustItems : SEED_POS_PAGE.trustItems).map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <ShieldCheck
                      className="text-brand-forest h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    {item}
                  </span>
                ),
              )}
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <Link
                to="/downloads"
                hash="pos"
                className="text-brand-forest inline-flex items-center gap-1.5 font-medium hover:underline"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download POS {releases.pos.tagName}</span>
              </Link>
            </div>
          </RevealBlock>

          {/* Visual Proof Anchor */}
          <RevealBlock delay={0.05} immediate className="flex flex-col lg:col-span-6">
            <div className="border-brand-border bg-brand-forest-deep relative flex flex-1 flex-col justify-end overflow-hidden rounded-lg border shadow-sm">
              <div className="relative aspect-[16/10] w-full flex-1 lg:aspect-auto lg:min-h-[360px]">
                <OptimizedImage
                  media={posPage.showcaseMedia}
                  width={960}
                  height={620}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-full w-full object-cover lg:absolute lg:inset-0"
                  fallbackClassName="w-full h-full min-h-[260px] text-headline-lg"
                />
                <div
                  aria-hidden="true"
                  className="from-brand-forest-deep via-brand-forest-deep/65 absolute inset-0 bg-gradient-to-t to-transparent"
                />

                <div className="relative z-10 flex h-full flex-col justify-end gap-4 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-brand-lime font-semibold tracking-wide">
                      {posPage.benchmarkLabel}
                    </span>
                    <span className="font-mono text-xs text-white/90 tabular-nums">
                      {posPage.benchmarkHeadline}
                    </span>
                  </div>

                  <div className="bg-brand-forest-deep/90 grid grid-cols-3 gap-3 rounded-md border border-white/15 p-3.5 backdrop-blur-sm sm:p-4">
                    <div>
                      <p className="font-body text-[11px] text-white/75">STK Settlement</p>
                      <p className="font-mono text-base font-semibold text-white tabular-nums sm:text-lg">
                        1.4s
                      </p>
                    </div>
                    <div>
                      <p className="font-body text-[11px] text-white/75">Matched Tills</p>
                      <p className="text-brand-lime font-mono text-base font-semibold tabular-nums sm:text-lg">
                        99.8%
                      </p>
                    </div>
                    <div>
                      <p className="font-body text-[11px] text-white/75">Daily Closeout</p>
                      <p className="font-mono text-base font-semibold text-white tabular-nums sm:text-lg">
                        10 min
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Interactive POS Counter Terminal Sandbox */}
      {!hidden.sandbox && (
        <section
          id="pos-sandbox"
          ref={sandboxRef}
          className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6 sm:gap-8">
            <div className="border-brand-border flex flex-col justify-between gap-4 border-b pb-5 md:flex-row md:items-end">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                  {posPage.sandboxEyebrow}
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                  {posPage.sandboxHeadline}
                </h2>
                <p className="font-body text-body-sm text-brand-ink-muted max-w-[60ch]">
                  {posPage.sandboxDescription}
                </p>
              </div>

              {heldOrders.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {heldOrders.map((held) => (
                    <button
                      key={held.id}
                      type="button"
                      onClick={() => resumeHeldOrder(held.id)}
                      className="bg-brand-surface-sage border-brand-border text-mono-sm text-brand-forest hover:bg-brand-surface-muted min-h-[40px] rounded-sm border px-3.5 py-2 font-mono whitespace-nowrap"
                    >
                      Resume {held.id} ({held.lines.length})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Ergonomic Switcher between Catalog & Active Ticket */}
            <div
              role="tablist"
              aria-label="POS Mobile Workspace Switcher"
              className="bg-brand-surface-sage border-brand-border grid grid-cols-2 gap-1 rounded-md border p-1 lg:hidden"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === 'catalog'}
                onClick={() => {
                  setMobileView('catalog');
                  trackEvent('pos_mobile_view_switched', {view: 'catalog'});
                }}
                className={`font-label text-label-md relative min-h-[44px] rounded-sm px-3 py-2 whitespace-nowrap transition-colors ${
                  mobileView === 'catalog'
                    ? 'text-brand-forest font-semibold'
                    : 'text-brand-ink-muted'
                }`}
              >
                {mobileView === 'catalog' && (
                  <motion.span
                    layoutId="pos-mobile-tab"
                    transition={SCACE_SPRING}
                    className="bg-brand-surface border-brand-border absolute inset-0 rounded-sm border shadow-xs"
                  />
                )}
                <span className="relative z-10">Product Catalog ({filteredCatalog.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={mobileView === 'ticket'}
                onClick={() => {
                  setMobileView('ticket');
                  trackEvent('pos_mobile_view_switched', {view: 'ticket'});
                }}
                className={`font-label text-label-md relative min-h-[44px] rounded-sm px-3 py-2 whitespace-nowrap transition-colors ${
                  mobileView === 'ticket'
                    ? 'text-brand-forest font-semibold'
                    : 'text-brand-ink-muted'
                }`}
              >
                {mobileView === 'ticket' && (
                  <motion.span
                    layoutId="pos-mobile-tab"
                    transition={SCACE_SPRING}
                    className="bg-brand-surface border-brand-border absolute inset-0 rounded-sm border shadow-xs"
                  />
                )}
                <span className="relative z-10 tabular-nums">
                  Active Ticket ({totalUnits} · {formatKsh(subtotal)})
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left Product Catalog */}
              <div
                className={`flex-col gap-4 lg:col-span-7 ${
                  mobileView === 'catalog' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <Search
                      className="text-brand-ink-muted absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSearch(val);
                        if (val.trim().length >= 2) {
                          trackEvent('pos_catalog_searched', {queryLength: val.trim().length});
                        }
                      }}
                      placeholder="Scan barcode or search SKU / item name..."
                      aria-label="Search POS catalog"
                      className="border-brand-border bg-brand-surface-sage font-body text-body-sm text-brand-ink focus:border-brand-forest min-h-[44px] w-full rounded-sm border py-2.5 pr-4 pl-10 focus:bg-white focus:ring-0"
                    />
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`font-label text-label-sm min-h-[40px] shrink-0 rounded-sm px-3.5 py-2 whitespace-nowrap transition-colors ${
                          category === cat
                            ? 'bg-brand-forest text-brand-surface font-semibold'
                            : 'bg-brand-surface-sage border-brand-border text-brand-ink-muted hover:text-brand-ink border'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredCatalog.length === 0 ? (
                  <div className="bg-brand-surface-sage border-brand-border flex flex-col items-center gap-3 rounded-lg border px-6 py-12 text-center">
                    <p className="font-title text-title-md text-brand-ink">
                      No catalog SKUs match &ldquo;{search}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setCategory('All');
                      }}
                      className="bg-brand-forest text-brand-surface font-label text-label-sm min-h-[40px] rounded-sm px-4 py-2"
                    >
                      Reset Catalog Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {filteredCatalog.map((product) => {
                      const inCartQty = cartQtyMap[product.id] ?? 0;
                      const remainingStock = Math.max(0, product.stockQty - inCartQty);
                      return (
                        <button
                          key={product.id}
                          type="button"
                          aria-label={`Add ${product.name} (${formatKsh(product.priceKsh)}) to ticket`}
                          onClick={() => addToCart(product)}
                          className="bg-brand-surface-sage border-brand-border hover:border-brand-forest hover:bg-brand-surface group flex min-h-[124px] flex-col justify-between gap-3 rounded-lg border p-4 text-left transition-all duration-150 active:scale-[0.99]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-label-sm text-brand-ink-muted font-mono">
                                {product.sku} · {product.category}
                              </span>
                              <h3 className="font-title text-title-md text-brand-ink group-hover:text-brand-forest mt-1">
                                {product.name}
                              </h3>
                            </div>
                            {inCartQty > 0 && (
                              <span className="text-brand-forest shrink-0 font-mono text-xs font-semibold tabular-nums">
                                ×{inCartQty}
                              </span>
                            )}
                          </div>
                          <div className="border-brand-border/80 text-mono-sm flex items-center justify-between border-t pt-2.5 font-mono tabular-nums">
                            <span className="text-brand-forest font-semibold">
                              {formatKsh(product.priceKsh)}
                            </span>
                            <span className="text-brand-ink-muted">{remainingStock} in stock</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Active Register & Payment Panel */}
              <div
                className={`flex-col gap-5 lg:col-span-5 ${
                  mobileView === 'ticket' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <div className="bg-brand-surface-sage border-brand-border flex flex-col gap-5 rounded-lg border p-5 sm:p-6">
                  <div className="border-brand-border flex items-center justify-between border-b pb-3">
                    <div>
                      <h3 className="font-headline text-headline-sm text-brand-ink">
                        Active Ticket
                      </h3>
                      <span className="text-mono-sm text-brand-ink-muted font-mono">
                        Westlands Counter 1 · Live ERP Sync
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={holdCurrentOrder}
                      disabled={cart.length === 0}
                      className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-sm inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3 py-1.5 whitespace-nowrap disabled:opacity-40"
                    >
                      <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hold Order</span>
                    </button>
                  </div>

                  {receiptCode && (
                    <motion.output
                      key={receiptCode}
                      initial={{opacity: 0.75, y: 4}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.16, ease: SCACE_EASE}}
                      className="border-success bg-success-container text-on-success-container flex flex-col gap-1 rounded-sm border p-4"
                    >
                      <div className="font-label text-label-md flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Payment Settled &amp; KRA eTIMS Signed</span>
                      </div>
                      <span className="text-mono-sm font-mono tabular-nums">
                        Fiscal Receipt: {receiptCode}
                      </span>
                    </motion.output>
                  )}

                  {cart.length === 0 ? (
                    <div className="bg-brand-surface border-brand-border flex flex-col items-center gap-2 rounded-md border py-8 text-center">
                      <ReceiptText className="text-brand-ink-muted h-7 w-7" aria-hidden="true" />
                      <p className="font-body text-body-sm text-brand-ink-muted max-w-[30ch]">
                        Select products from the catalog to build a live counter ticket.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-brand-surface border-brand-border divide-brand-border divide-y rounded-md border px-4">
                      {cart.map((line) => (
                        <div
                          key={line.item.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-label text-label-md text-brand-ink truncate">
                              {line.item.name}
                            </p>
                            <span className="text-mono-sm text-brand-ink-muted font-mono tabular-nums">
                              {formatKsh(line.item.priceKsh)} × {line.qty}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Decrease ${line.item.name}`}
                              onClick={() => updateQty(line.item.id, -1)}
                              className="border-brand-border hover:bg-brand-surface-sage flex h-9 w-9 items-center justify-center rounded-xs border"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-mono-sm w-6 text-center font-mono font-semibold tabular-nums">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${line.item.name}`}
                              onClick={() => updateQty(line.item.id, 1)}
                              className="border-brand-border hover:bg-brand-surface-sage flex h-9 w-9 items-center justify-center rounded-xs border"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${line.item.name}`}
                              onClick={() => updateQty(line.item.id, -line.qty)}
                              className="text-brand-ink-muted flex h-9 w-9 items-center justify-center rounded-xs hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-brand-surface border-brand-border text-mono-sm flex flex-col gap-2 rounded-md border p-4 font-mono tabular-nums">
                    <div className="text-brand-ink-muted flex justify-between">
                      <span>16% VAT (Inclusive)</span>
                      <span>{formatKsh(vatIncluded)}</span>
                    </div>
                    {paymentMethod === 'cash' && subtotal > 0 && (
                      <div className="text-brand-forest flex justify-between">
                        <span>Cash Change Due</span>
                        <span>{formatKsh(changeDue)}</span>
                      </div>
                    )}
                    <div className="font-headline text-headline-sm text-brand-ink border-brand-border flex justify-between border-t pt-2">
                      <span>Total Due</span>
                      <span>{formatKsh(subtotal)}</span>
                    </div>
                  </div>

                  {/* Tender Method Selector */}
                  <div className="flex flex-col gap-3">
                    <div
                      role="tablist"
                      aria-label="POS payment method"
                      className="bg-brand-surface border-brand-border grid grid-cols-3 gap-1 rounded-sm border p-1"
                    >
                      {[
                        {id: 'mpesa_stk' as const, label: 'M-Pesa STK', icon: Smartphone},
                        {id: 'cash' as const, label: 'Cash', icon: Banknote},
                        {id: 'card' as const, label: 'Card', icon: CreditCard},
                      ].map((method) => {
                        const active = paymentMethod === method.id;
                        const Icon = method.icon;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              setPaymentMethod(method.id);
                              trackEvent('pos_payment_method_selected', {method: method.id});
                            }}
                            className={`font-label text-label-sm flex min-h-[40px] items-center justify-center gap-1.5 rounded-xs px-2 py-1.5 whitespace-nowrap transition-colors ${
                              active
                                ? 'bg-brand-forest text-brand-surface font-semibold'
                                : 'text-brand-ink-muted hover:text-brand-ink'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{method.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {paymentMethod === 'mpesa_stk' && (
                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="mpesaPhone"
                          className="font-label text-label-sm text-brand-ink"
                        >
                          Customer M-Pesa Phone
                        </label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            id="mpesaPhone"
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            className="border-brand-border bg-brand-surface text-mono-sm text-brand-ink focus:border-brand-forest min-h-[44px] flex-1 rounded-sm border px-3 py-2 font-mono focus:ring-0"
                          />
                          <button
                            type="button"
                            disabled={cart.length === 0}
                            onClick={completePayment}
                            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm px-4 py-2 whitespace-nowrap disabled:opacity-40"
                          >
                            <Smartphone className="text-brand-lime h-4 w-4" aria-hidden="true" />
                            <span>Send STK Push</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'cash' && (
                      <div className="flex flex-col gap-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-brand-ink">
                            Cash Tendered (Ksh)
                          </span>
                          <div className="flex gap-1.5">
                            {[subtotal || 1000, 2000, 5000].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setCashTendered(preset)}
                                className="bg-brand-surface border-brand-border text-mono-sm text-brand-ink hover:bg-brand-surface-muted min-h-[34px] rounded-xs border px-2.5 py-1 font-mono tabular-nums"
                              >
                                {preset.toLocaleString('en-KE')}
                              </button>
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={cart.length === 0 || cashTendered < subtotal}
                          onClick={completePayment}
                          className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-sm px-4 py-2 whitespace-nowrap disabled:opacity-40"
                        >
                          <Banknote className="text-brand-lime h-4 w-4" aria-hidden="true" />
                          <span>Settle Cash &amp; Print eTIMS Receipt</span>
                        </button>
                      </div>
                    )}

                    {paymentMethod === 'card' && (
                      <button
                        type="button"
                        disabled={cart.length === 0}
                        onClick={completePayment}
                        className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-sm px-4 py-2 whitespace-nowrap disabled:opacity-40"
                      >
                        <CreditCard className="text-brand-lime h-4 w-4" aria-hidden="true" />
                        <span>Charge PDQ Terminal &amp; Sign eTIMS</span>
                      </button>
                    )}
                  </div>

                  {/* Live Ledger Event Audit Feed */}
                  <div className="border-brand-border flex flex-col gap-2 border-t pt-4">
                    <span className="font-label text-label-sm text-brand-ink-muted">
                      Recent Till &amp; ERP Ledger Events
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {recentEvents.map((ev) => (
                        <div
                          key={ev.receiptCode}
                          className="bg-brand-surface border-brand-border text-mono-sm flex items-center justify-between gap-2 rounded-xs border px-3 py-2 font-mono tabular-nums"
                        >
                          <span className="text-brand-ink truncate">
                            {ev.receiptCode} · {ev.methodLabel} (-{ev.unitsSold} SKU)
                          </span>
                          <span className="text-brand-forest shrink-0 font-semibold">
                            {formatKsh(ev.totalKsh)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 02: Why Retail Chains Switch to Scace POS */}
      {!hidden.capabilities && (
        <section className="bg-brand-surface-sage border-brand-border border-y px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                {posPage.capabilitiesEyebrow}
              </span>
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                {posPage.capabilitiesHeadline}
              </h2>
            </div>

            <div className="bg-brand-surface border-brand-border divide-brand-border grid grid-cols-1 divide-y overflow-hidden rounded-lg border md:grid-cols-3 md:divide-x md:divide-y-0">
              {posPage.capabilities.map((cap, idx) => (
                <div key={cap.id} className="flex flex-col justify-between gap-5 p-6">
                  <div className="flex flex-col gap-2.5">
                    <span className="text-brand-ink-muted font-mono text-xs font-medium tabular-nums">
                      {cap.code ?? String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-headline text-headline-sm text-brand-ink">{cap.title}</h3>
                    <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                  <span className="text-brand-forest border-brand-border/70 border-t pt-3 font-mono text-xs font-semibold tabular-nums">
                    {cap.metricValue ?? cap.metricLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* POS Desktop & Counter Installer Downloads */}
      {!hidden.downloads && (
        <section className="bg-brand-surface border-brand-border border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-brand-forest font-mono text-xs font-semibold uppercase">
                  {posPage.downloadsEyebrow}
                </p>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink mt-1 text-balance">
                  {posPage.downloadsHeadline}
                </h2>
              </div>
              <Link
                to="/downloads"
                className="text-brand-forest font-label text-label-md inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap hover:underline"
              >
                <span>{posPage.downloadsDescription}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <PosReleaseCard
              pos={releases.pos}
              releasesUrl={releases.releasesUrl}
              sourcePage="pos_page"
            />
          </div>
        </section>
      )}

      {/* Section 03: Proof & Trial Conversion */}
      {(!hidden.quote || !hidden.cta) && (
        <section ref={proofRef} className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {!hidden.quote && (
              <div
                className={`bg-brand-surface-sage border-brand-border flex flex-col justify-between gap-6 rounded-lg border p-6 sm:p-8 ${
                  hidden.cta ? 'lg:col-span-12' : 'lg:col-span-7'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <Quote className="text-brand-forest h-7 w-7" aria-hidden="true" />
                  <blockquote className="font-headline text-headline-sm sm:text-headline-md text-brand-ink leading-snug text-pretty">
                    {posPage.quoteText}
                  </blockquote>
                </div>
                <div className="border-brand-border flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                  <div>
                    <p className="font-title text-title-md text-brand-ink">{posPage.quoteAuthor}</p>
                    <p className="font-body text-body-sm text-brand-ink-muted">
                      {posPage.quoteRole}
                    </p>
                  </div>
                  <Link
                    to="/erp"
                    onClick={() =>
                      trackNavigationClick({
                        label: 'See Stock Sync in Scace ERP',
                        destination: '/erp',
                        area: 'section',
                      })
                    }
                    className="text-brand-forest font-label text-label-md inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap hover:underline"
                  >
                    <span>See live ERP stock sync</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}

            {!hidden.cta && (
              <div
                className={`bg-brand-forest-deep text-brand-on-dark flex flex-col justify-between gap-6 rounded-lg p-6 sm:p-8 ${
                  hidden.quote ? 'lg:col-span-12' : 'lg:col-span-5'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-brand-lime font-semibold tracking-wide">
                    {posPage.ctaEyebrow}
                  </span>
                  <h2 className="font-headline text-headline-md text-brand-on-dark text-balance">
                    {posPage.ctaHeadline}
                  </h2>
                  <p className="font-body text-body-sm text-brand-on-dark-muted text-pretty">
                    {posPage.ctaDescription}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <SmartLink
                    href={posPage.ctaPrimaryTo}
                    onClick={() => {
                      trackEvent('cta_clicked', {
                        source: 'pos_bottom_card',
                        label: posPage.ctaPrimaryLabel,
                      });
                      trackNavigationClick({
                        label: posPage.ctaPrimaryLabel,
                        destination: posPage.ctaPrimaryTo,
                        area: 'cta_banner',
                      });
                    }}
                    className="bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm px-5 py-3 font-semibold whitespace-nowrap transition-colors"
                  >
                    {posPage.ctaPrimaryLabel}
                  </SmartLink>
                  <SmartLink
                    href={posPage.ctaSecondaryTo}
                    onClick={() => {
                      trackEvent('cta_clicked', {
                        source: 'pos_bottom_card',
                        label: posPage.ctaSecondaryLabel,
                      });
                      trackNavigationClick({
                        label: posPage.ctaSecondaryLabel,
                        destination: posPage.ctaSecondaryTo,
                        area: 'cta_banner',
                      });
                    }}
                    className="bg-brand-forest-surface text-brand-on-dark hover:bg-brand-forest font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-5 py-2.5 whitespace-nowrap transition-colors"
                  >
                    {posPage.ctaSecondaryLabel}
                  </SmartLink>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
