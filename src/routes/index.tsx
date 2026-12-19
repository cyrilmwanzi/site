import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Factory,
  Layers,
  Quote,
  ShieldCheck,
  Smartphone,
  Store,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useState} from 'react';
import {RevealBlock, SCACE_EASE, SCACE_SPRING} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {IntegrationIcon} from '@/components/ScaceIcon';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  mergeRouteSeo,
} from '@/lib/seo';
import {
  HOME_INTEGRATION_TILES,
  SEED_HOME_PAGE,
  SEED_INDUSTRIES,
  SEED_SITE_SETTINGS,
  SEED_SUITE_DATA,
} from '@/sanity/seed';
import {getHomePageFn} from '@/server/cms.functions';

export const Route = createFileRoute('/')({
  loader: () => getHomePageFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    const home = loaderData?.home ?? SEED_HOME_PAGE;
    const pricingTiers = loaderData?.pricingTiers ?? [];
    const faqJsonLd = buildFaqJsonLd(home.faqs ?? []);
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo ?? home.seo,
      settings,
      fallbackTitle: settings.defaultSeoTitle ?? 'Scace — One Platform to Run Your Business & Team',
      fallbackDescription:
        settings.defaultSeoDescription ??
        'Unify multi-branch inventory, M-Pesa POS, recipe-driven manufacturing, and Android shift rosters in one real-time platform.',
      path: '/',
      coverImage: home.showcaseMedia?.sanityImage ?? null,
      jsonLd: [
        buildOrganizationJsonLd(settings, pricingTiers),
        buildWebsiteJsonLd(settings),
        buildBreadcrumbJsonLd([{name: 'Home', path: '/'}], settings.siteUrl),
        ...(faqJsonLd ? [faqJsonLd] : []),
      ],
    });
  },
  component: HomePage,
});

type SuiteTabKey = 'erp' | 'pos' | 'workforce';
type TileFilterKey = 'All' | 'Payments & Tax' | 'Accounting' | 'Messaging & API';

const SUITE_TAB_IDS: SuiteTabKey[] = ['erp', 'pos', 'workforce'];
const DEFAULT_SUITE_TAB_LABELS = ['Core Ledger', 'POS & Alerts', 'Floor & Shifts'];
const TILE_FILTER_KEYS: TileFilterKey[] = [
  'All',
  'Payments & Tax',
  'Accounting',
  'Messaging & API',
];

const TILE_CATEGORY_MAP: Record<string, Exclude<TileFilterKey, 'All'>> = {
  'M-Pesa': 'Payments & Tax',
  eTIMS: 'Payments & Tax',
  'Visa / Card': 'Payments & Tax',
  QuickBooks: 'Accounting',
  Xero: 'Accounting',
  Shopify: 'Accounting',
  WooCommerce: 'Accounting',
  WhatsApp: 'Messaging & API',
  Slack: 'Messaging & API',
  SendGrid: 'Messaging & API',
  Webhooks: 'Messaging & API',
  'REST API': 'Messaging & API',
};

function getPillarIcon(ctaTo: string, index: number) {
  if (ctaTo.includes('/pos')) return Store;
  if (ctaTo.includes('/production')) return Factory;
  if (ctaTo.includes('/workforce')) return Smartphone;
  if (ctaTo.includes('/erp')) return Layers;
  return [Layers, Store, Factory, Smartphone][index % 4] ?? Layers;
}

function formatKshCompact(value: number): string {
  if (value >= 1_000_000) {
    return `Ksh ${(value / 1_000_000).toFixed(2)}M`;
  }
  return `Ksh ${value.toLocaleString('en-KE')}`;
}

function HomePage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const home = loaderData?.home ?? SEED_HOME_PAGE;
  const suite = loaderData?.suite ?? SEED_SUITE_DATA;
  const industries = Array.isArray(loaderData?.industries)
    ? loaderData.industries
    : SEED_INDUSTRIES;
  const hidden = home.hiddenSections ?? {};

  const branches = suite.branches.length > 0 ? suite.branches : SEED_SUITE_DATA.branches;
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id ?? 'nbo-central');
  const [mobileSuiteTab, setMobileSuiteTab] = useState<SuiteTabKey>('erp');
  const [tileFilter, setTileFilter] = useState<TileFilterKey>('All');

  const suiteMobileTabs = SUITE_TAB_IDS.map((id, idx) => ({
    id,
    label: home.suiteTabLabels?.[idx] || DEFAULT_SUITE_TAB_LABELS[idx] || id,
  }));
  const tileFilters = TILE_FILTER_KEYS.map((key, idx) => ({
    key,
    label: home.integrationFilterLabels?.[idx] || key,
  }));
  const pillarModules =
    home.pillarModules && home.pillarModules.length > 0
      ? home.pillarModules
      : (SEED_HOME_PAGE.pillarModules ?? []);

  const preFooter = {
    hidden: hidden.preFooter ?? settings.preFooter?.hidden ?? false,
    headlinePrefix: home.preFooterHeadlinePrefix || settings.preFooter?.headlinePrefix || '',
    headlineAccent: home.preFooterHeadlineAccent || settings.preFooter?.headlineAccent || '',
    headlineSuffix: home.preFooterHeadlineSuffix || settings.preFooter?.headlineSuffix || '',
    description: home.preFooterDescription || settings.preFooter?.description || '',
    primaryCtaLabel: home.preFooterPrimaryCtaLabel || settings.preFooter?.primaryCtaLabel || '',
    primaryCtaTo: home.preFooterPrimaryCtaTo || settings.preFooter?.primaryCtaHref || '',
    secondaryCtaLabel:
      home.preFooterSecondaryCtaLabel || settings.preFooter?.secondaryCtaLabel || '',
    secondaryCtaTo: home.preFooterSecondaryCtaTo || settings.preFooter?.secondaryCtaHref || '',
  };

  const defaultSelectedMonth =
    home.erpMonthlyRevenue.find((item) => item.highlighted)?.month ??
    home.erpMonthlyRevenue[4]?.month ??
    'Jul';
  const [selectedMonth, setSelectedMonth] = useState(defaultSelectedMonth);
  const [channelState, setChannelState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(home.posChannels.map((ch) => [ch.id, ch.enabled])),
  );

  const activeBranch = branches.find((b) => b.id === selectedBranchId) ?? branches[0];
  const activePoint =
    home.erpMonthlyRevenue.find((item) => item.month === selectedMonth) ??
    home.erpMonthlyRevenue[0];
  const maxAmount = Math.max(...home.erpMonthlyRevenue.map((item) => item.amountKsh), 1);

  const visibleTiles =
    tileFilter === 'All'
      ? HOME_INTEGRATION_TILES
      : HOME_INTEGRATION_TILES.filter((tile) => TILE_CATEGORY_MAP[tile.name] === tileFilter);

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Enterprise Asymmetric Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 pt-8 pb-10 sm:px-8 sm:pt-14 sm:pb-12 lg:px-12 lg:pt-16 lg:pb-14">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 lg:gap-12">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Hero Proposition & Primary Action */}
            <RevealBlock
              immediate
              className="flex flex-col justify-center gap-5 lg:col-span-6 lg:py-2"
            >
              <div className="font-label text-label-sm text-brand-forest flex flex-wrap items-center gap-2 tracking-wide">
                <span className="font-semibold">{home.heroEyebrow}</span>
                <span aria-hidden="true" className="text-brand-border-dark/40">
                  ·
                </span>
                <span className="text-brand-ink-muted">{settings.regionsLabel}</span>
              </div>

              <h1 className="font-headline text-brand-ink text-[2.125rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:text-[2.75rem] lg:text-[3.25rem]">
                {home.heroHeadlinePrefix}{' '}
                <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                  {home.heroHeadlineAccent}
                </span>{' '}
                {home.heroHeadlineSuffix}
              </h1>

              <p className="font-body text-body-md text-brand-ink-muted max-w-[56ch] leading-relaxed text-pretty">
                {home.heroDescription}
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                {home.primaryCtaLabel && home.primaryCtaTo && (
                  <SmartLink
                    href={home.primaryCtaTo}
                    onClick={() =>
                      trackNavigationClick({
                        label: home.primaryCtaLabel,
                        destination: home.primaryCtaTo,
                        area: 'hero',
                      })
                    }
                    className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                  >
                    <span>{home.primaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </SmartLink>
                )}
                {home.secondaryCtaLabel && home.secondaryCtaTo && (
                  <SmartLink
                    href={home.secondaryCtaTo}
                    onClick={() =>
                      trackNavigationClick({
                        label: home.secondaryCtaLabel,
                        destination: home.secondaryCtaTo,
                        area: 'hero',
                      })
                    }
                    className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                  >
                    {home.secondaryCtaLabel}
                  </SmartLink>
                )}
              </div>

              <div className="font-body text-body-sm text-brand-ink-muted border-brand-border/70 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t pt-4">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                  KRA eTIMS &amp; M-Pesa certified
                </span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>14-day guided sandbox</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <Link
                  to="/downloads"
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Download Android & POS Apps',
                      destination: '/downloads',
                      area: 'hero',
                    })
                  }
                  className="text-brand-forest font-medium hover:underline"
                >
                  Download Android &amp; POS Apps
                </Link>
              </div>
            </RevealBlock>

            {/* Enterprise Visual Focal Anchor + Live Branch Telemetry */}
            <RevealBlock delay={0.05} immediate className="flex flex-col lg:col-span-6">
              <div className="border-brand-border bg-brand-forest-deep relative flex flex-1 flex-col justify-between overflow-hidden rounded-lg border shadow-sm">
                <div className="relative aspect-[16/10] w-full flex-1 lg:aspect-auto lg:min-h-[380px]">
                  <OptimizedImage
                    media={home.showcaseMedia}
                    width={960}
                    height={640}
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="h-full w-full object-cover lg:absolute lg:inset-0"
                    fallbackClassName="w-full h-full min-h-[260px] text-headline-lg"
                  />
                  <div
                    aria-hidden="true"
                    className="from-brand-forest-deep via-brand-forest-deep/55 absolute inset-0 bg-gradient-to-t to-transparent"
                  />

                  {/* Bottom Interactive Branch Switcher & Telemetry Bar */}
                  <div className="relative z-10 flex h-full flex-col justify-end gap-3 p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-brand-lime tracking-wide">
                        Live Multi-Branch Snapshot
                      </span>
                      <span className="font-mono text-xs text-white/90 tabular-nums">
                        POS Settlement: 1.4s · eTIMS Active
                      </span>
                    </div>

                    {/* Thumb-Friendly Branch Tabs */}
                    <div
                      role="tablist"
                      aria-label="Inspect Scace branch snapshot"
                      className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
                    >
                      {branches.map((branch) => {
                        const active = branch.id === activeBranch?.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              setSelectedBranchId(branch.id);
                              trackEvent('home_branch_snapshot_selected', {
                                branchId: branch.id,
                                branchName: branch.name,
                              });
                            }}
                            className={`font-label text-label-sm min-h-[40px] shrink-0 rounded-sm px-3 py-1.5 whitespace-nowrap transition-colors duration-150 ${
                              active
                                ? 'bg-brand-lime text-brand-on-lime font-semibold'
                                : 'bg-brand-forest-deep/80 text-brand-on-dark hover:bg-brand-forest-surface border border-white/15'
                            }`}
                          >
                            {branch.name.split(' · ')[0]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Branch Ledger Readout */}
                    {activeBranch && (
                      <motion.div
                        key={activeBranch.id}
                        initial={{opacity: 0.75, y: 4}}
                        animate={{opacity: 1, y: 0}}
                        transition={{duration: 0.16, ease: SCACE_EASE}}
                        className="bg-brand-forest-deep/90 grid grid-cols-3 gap-3 rounded-md border border-white/15 p-3.5 backdrop-blur-sm sm:p-4"
                      >
                        <div className="min-w-0">
                          <p className="font-body text-[11px] text-white/75">Stock Valuation</p>
                          <p className="font-mono text-sm font-semibold text-white tabular-nums sm:text-base">
                            {formatKshCompact(activeBranch.valuationKsh)}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="font-body text-[11px] text-white/75">Active SKUs</p>
                          <p className="font-mono text-sm font-semibold text-white tabular-nums sm:text-base">
                            {activeBranch.activeSkus}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="font-body text-[11px] text-white/75">Branch Status</p>
                          <p className="text-brand-lime truncate font-mono text-sm font-semibold sm:text-base">
                            {activeBranch.status}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </RevealBlock>
          </div>

          {/* Enterprise Partner & Compliance Strip */}
          {!hidden.partners && (
            <RevealBlock
              delay={0.08}
              className="border-brand-border/80 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center sm:gap-6 sm:pt-8"
            >
              <span className="font-body text-body-sm text-brand-ink-muted shrink-0 whitespace-pre-line">
                {home.partnerCaption}
              </span>
              <div className="text-brand-ink-muted grid w-full grid-cols-2 gap-x-6 gap-y-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end sm:gap-x-8">
                {home.partners.map((partner) => (
                  <span
                    key={partner}
                    className="font-headline text-title-md text-brand-ink/80 tracking-tight whitespace-nowrap"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </RevealBlock>
          )}
        </div>
      </section>

      {/* Section 01: Unified Operational Suite */}
      {!hidden.suite && (
        <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8 sm:gap-10">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="flex max-w-[640px] flex-col gap-2">
                <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                  {home.suiteSectionNumber || '01.'} {home.suiteEyebrow}
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                  {home.suiteHeadline}
                </h2>
              </div>
              <p className="font-body text-body-md text-brand-ink-muted max-w-[460px] text-pretty">
                {home.suiteDescription}
              </p>
            </div>

            {/* Mobile Ergonomic Segmented Switcher (Prevents Mobile Scroll Fatigue) */}
            <div
              role="tablist"
              aria-label="Operational Suite Modules"
              className="bg-brand-surface-sage border-brand-border grid grid-cols-3 gap-1 rounded-md border p-1 md:hidden"
            >
              {suiteMobileTabs.map((tab) => {
                const active = mobileSuiteTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMobileSuiteTab(tab.id);
                      trackEvent('home_suite_tab_changed', {tab: tab.id});
                    }}
                    className={`font-label text-label-md relative min-h-[44px] rounded-sm px-2 py-2 whitespace-nowrap transition-colors duration-150 ${
                      active ? 'text-brand-forest font-semibold' : 'text-brand-ink-muted'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-suite-tab-bg"
                        transition={SCACE_SPRING}
                        className="bg-brand-surface border-brand-border absolute inset-0 rounded-sm border shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Suite Asymmetric Workbench Grid (Tabbed on mobile, full bento on md+/lg+) */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              {/* ERP Revenue & Ledger Workbench */}
              <div
                className={`bg-brand-surface-sage border-brand-border flex-col gap-6 rounded-lg border p-5 sm:p-8 md:col-span-12 md:grid md:grid-cols-12 md:items-center md:gap-8 ${
                  mobileSuiteTab === 'erp' ? 'flex' : 'hidden md:grid'
                }`}
              >
                <div className="flex flex-col items-start gap-4 md:col-span-5">
                  <span className="text-brand-forest font-mono text-xs font-medium">
                    {home.erpBranchLabel} · {home.erpGrowthBadge}
                  </span>
                  <h3 className="font-headline text-headline-md text-brand-ink">
                    {home.erpCardTitle}
                  </h3>
                  <p className="font-body text-body-md text-brand-ink-muted text-pretty">
                    {home.erpCardDescription}
                  </p>
                  <SmartLink
                    href={home.erpCtaTo || '/erp'}
                    className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 py-2.5 whitespace-nowrap transition-colors duration-150"
                  >
                    <span>{home.erpCtaLabel || 'Open Core Ledger Workspace'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </SmartLink>
                </div>

                <div className="bg-brand-surface border-brand-border flex flex-col gap-4 rounded-md border p-4 sm:p-6 md:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-md text-brand-ink">
                        Monthly Consolidated Branch Revenue
                      </span>
                      <span className="font-body text-body-sm text-brand-ink-muted">
                        Tap any month bar to inspect branch settlement totals
                      </span>
                    </div>
                    <div className="flex -space-x-2">
                      {home.avatars.slice(0, 3).map((person) => (
                        <OptimizedImage
                          key={person.id}
                          media={person.media}
                          width={56}
                          height={56}
                          className="border-brand-surface h-7 w-7 rounded-full border object-cover"
                          fallbackClassName="w-7 h-7 rounded-full border border-brand-surface text-[10px]"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Responsive Interactive Bar Chart */}
                  <div className="border-brand-border/60 flex flex-col gap-2 border-t pt-3">
                    <div className="flex h-36 items-end justify-between gap-1.5 sm:h-40 sm:gap-2.5">
                      {home.erpMonthlyRevenue.map((point) => {
                        const heightPct = Math.max(
                          22,
                          Math.round((point.amountKsh / maxAmount) * 100),
                        );
                        const isActive = point.month === selectedMonth;
                        return (
                          <motion.button
                            key={point.month}
                            type="button"
                            onClick={() => {
                              setSelectedMonth(point.month);
                              trackEvent('home_erp_month_inspected', {
                                month: point.month,
                                amountKsh: point.amountKsh,
                              });
                            }}
                            aria-label={`Inspect ${point.month}: ${point.label}`}
                            aria-pressed={isActive}
                            initial={{height: '18%'}}
                            animate={{height: `${heightPct}%`}}
                            whileHover={{opacity: 0.9}}
                            whileTap={{scaleY: 0.96}}
                            transition={{duration: 0.28, ease: SCACE_EASE}}
                            className={`min-w-[24px] flex-1 origin-bottom touch-manipulation rounded-t-sm transition-colors duration-150 ${
                              isActive
                                ? 'bg-brand-forest border-brand-lime border-t-2'
                                : 'bg-brand-surface-muted hover:bg-brand-border'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <div className="text-label-sm text-brand-ink-muted flex items-center justify-between gap-1 font-mono tabular-nums">
                      {home.erpMonthlyRevenue.map((point) => {
                        const isActive = point.month === selectedMonth;
                        return (
                          <button
                            key={point.month}
                            type="button"
                            onClick={() => {
                              setSelectedMonth(point.month);
                              trackEvent('home_erp_month_inspected', {
                                month: point.month,
                                amountKsh: point.amountKsh,
                              });
                            }}
                            className={`min-h-[36px] flex-1 text-center transition-colors ${
                              isActive ? 'text-brand-forest font-semibold' : 'hover:text-brand-ink'
                            }`}
                          >
                            {point.month}
                          </button>
                        );
                      })}
                    </div>
                    {activePoint && (
                      <motion.div
                        key={activePoint.month}
                        initial={{opacity: 0.75, y: 4}}
                        animate={{opacity: 1, y: 0}}
                        transition={{duration: 0.16, ease: SCACE_EASE}}
                        className="text-mono-sm text-brand-ink-muted border-brand-border/50 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 font-mono tabular-nums"
                      >
                        <span>Selected: {activePoint.month} Ledger</span>
                        <span className="text-brand-forest font-semibold">
                          {activePoint.label} · {activePoint.branchesActive} Branches
                        </span>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>

              {/* POS & Smart Channels Card */}
              <div
                className={`bg-brand-surface-sage border-brand-border flex-col justify-between gap-6 rounded-lg border p-5 sm:p-8 md:col-span-6 ${
                  mobileSuiteTab === 'pos' ? 'flex' : 'hidden md:flex'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-headline-md text-brand-ink">
                      {home.posCardTitle}
                    </h3>
                    <SmartLink
                      href={home.posCtaTo || '/pos'}
                      className="font-label text-label-sm bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted inline-flex min-h-[36px] shrink-0 items-center rounded-sm border px-3 py-1.5 whitespace-nowrap transition-colors"
                    >
                      {home.posCtaLabel || 'Open POS'}
                    </SmartLink>
                  </div>
                  <p className="font-body text-body-sm text-brand-ink-muted text-pretty">
                    {home.posCardDescription}
                  </p>
                </div>

                <div className="bg-brand-surface border-brand-border divide-brand-border flex flex-col divide-y rounded-md border">
                  {home.posChannels.map((channel) => {
                    const isOn = Boolean(channelState[channel.id]);
                    return (
                      <button
                        key={channel.id}
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        aria-label={`Toggle ${channel.label}`}
                        onClick={() => {
                          const next = !channelState[channel.id];
                          setChannelState((prev) => ({
                            ...prev,
                            [channel.id]: next,
                          }));
                          trackEvent('home_pos_channel_toggled', {
                            channelId: channel.id,
                            enabled: next,
                          });
                        }}
                        className="hover:bg-brand-surface-sage/60 flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-label text-label-md text-brand-ink">{channel.label}</p>
                          <p className="font-body text-body-sm text-brand-ink-muted truncate">
                            {channel.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span
                            className={`font-mono text-[11px] font-medium ${
                              isOn ? 'text-brand-forest' : 'text-brand-ink-muted'
                            }`}
                          >
                            {isOn ? 'Active' : 'Off'}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-150 ${
                              isOn
                                ? 'bg-brand-forest justify-end'
                                : 'bg-brand-surface-muted justify-start'
                            }`}
                          >
                            <motion.span
                              layout
                              transition={SCACE_SPRING}
                              className="bg-brand-surface h-5 w-5 rounded-full shadow-xs"
                            />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Production & Workforce Floor Feed Card */}
              <div
                className={`bg-brand-surface-sage border-brand-border flex-col justify-between gap-6 rounded-lg border p-5 sm:p-8 md:col-span-6 ${
                  mobileSuiteTab === 'workforce' ? 'flex' : 'hidden md:flex'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-headline-md text-brand-ink">
                      {home.workforceCardTitle}
                    </h3>
                    <SmartLink
                      href={home.productionCtaTo || '/production'}
                      className="font-label text-label-sm bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted inline-flex min-h-[36px] shrink-0 items-center rounded-sm border px-3 py-1.5 whitespace-nowrap transition-colors"
                    >
                      {home.productionCtaLabel || 'View Floor'}
                    </SmartLink>
                  </div>
                  <p className="font-body text-body-sm text-brand-ink-muted text-pretty">
                    {home.workforceCardDescription}
                  </p>
                </div>

                <div className="bg-brand-surface border-brand-border divide-brand-border flex flex-col divide-y rounded-md border">
                  {home.floorFeed.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 p-4">
                      <OptimizedImage
                        media={item.media}
                        width={64}
                        height={64}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                        fallbackClassName="w-9 h-9 rounded-full shrink-0 text-[11px]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-label text-label-md text-brand-ink truncate">
                            {item.authorName}
                          </p>
                          <span className="text-mono-sm text-brand-ink-muted shrink-0 font-mono tabular-nums">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-brand-ink-muted mt-0.5">
                          {item.message}
                        </p>
                      </div>
                    </div>
                  ))}
                  <SmartLink
                    href={home.workforceCtaTo || '/workforce'}
                    className="text-brand-forest hover:bg-brand-surface-sage/70 font-label text-label-md flex min-h-[48px] items-center justify-between px-4 py-2.5 transition-colors"
                  >
                    <span>{home.workforceCtaLabel || 'Preview Android Shift Roster'}</span>
                    <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </SmartLink>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 02: Core Enterprise Capabilities Matrix */}
      {!hidden.ops && pillarModules.length > 0 && (
        <section className="bg-brand-surface-sage border-brand-border border-y px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                  {home.opsEyebrow || '02. End-to-End Operations'}
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                  {home.opsHeadline || 'Four integrated modules, one unified ledger'}
                </h2>
              </div>
              <Link
                to="/solutions"
                className="text-brand-forest font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap hover:underline"
              >
                <span>{home.opsDescription || 'Explore full architecture'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="bg-brand-surface border-brand-border divide-brand-border grid grid-cols-1 divide-y overflow-hidden rounded-lg border md:grid-cols-2 md:divide-x md:divide-y lg:grid-cols-4 lg:divide-y-0">
              {pillarModules.map((pillar, idx) => {
                const Icon = getPillarIcon(pillar.ctaTo, idx);
                return (
                  <SmartLink
                    key={pillar.id || pillar.code}
                    href={pillar.ctaTo}
                    onClick={() =>
                      trackNavigationClick({
                        label: pillar.title,
                        destination: pillar.ctaTo,
                        area: 'section',
                      })
                    }
                    className="group hover:bg-brand-surface-sage/50 flex flex-col justify-between gap-5 p-6 transition-colors duration-150"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-brand-ink-muted font-mono text-xs font-medium tabular-nums">
                          {pillar.code}
                        </span>
                        <Icon className="text-brand-forest h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="font-headline text-headline-sm text-brand-ink group-hover:text-brand-forest transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>

                    <div className="border-brand-border/70 flex items-center justify-between border-t pt-3">
                      <span className="text-brand-forest font-mono text-xs font-medium tabular-nums">
                        {pillar.metricValue || pillar.metricLabel}
                      </span>
                      <ChevronRight
                        className="text-brand-ink-muted group-hover:text-brand-forest h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </SmartLink>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 03: Dark Forest Integrations Ecosystem */}
      {!hidden.integrations && (
        <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="bg-brand-forest-deep text-brand-on-dark mx-auto flex max-w-[1200px] flex-col items-center gap-8 rounded-xl px-5 py-10 text-center sm:px-10 sm:py-14">
            <div className="flex max-w-[580px] flex-col items-center gap-3">
              <span className="font-label text-label-sm text-brand-lime font-semibold tracking-wide">
                {home.integrationsSectionNumber || '03.'} {home.integrationsEyebrow}
              </span>
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-on-dark text-balance">
                {home.integrationsHeadline}
              </h2>
              <p className="font-body text-body-md text-brand-on-dark-muted text-pretty">
                {home.integrationsDescription}
              </p>
            </div>

            {/* Interactive Connector Category Filter */}
            <div
              role="tablist"
              aria-label="Filter Scace connectors"
              className="bg-brand-forest-surface/90 border-brand-border-dark flex max-w-full gap-1.5 overflow-x-auto rounded-md border p-1 sm:flex-wrap sm:justify-center"
            >
              {tileFilters.map((cat) => {
                const active = tileFilter === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTileFilter(cat.key);
                      trackEvent('home_integration_filter_selected', {category: cat.key});
                    }}
                    className={`font-label text-label-sm relative min-h-[40px] shrink-0 rounded-sm px-3.5 py-2 whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'bg-brand-lime text-brand-on-lime font-semibold'
                        : 'text-brand-on-dark-muted hover:text-brand-on-dark'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Responsive Integration Tile Grid */}
            <div className="grid w-full max-w-[960px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-6">
              {visibleTiles.map((tile, idx) => (
                <motion.div
                  key={tile.name}
                  initial={{opacity: 0.75, scale: 0.98}}
                  animate={{opacity: 1, scale: 1}}
                  whileHover={{y: -3}}
                  transition={{duration: 0.18, delay: idx * 0.015, ease: SCACE_EASE}}
                  className="bg-brand-surface text-brand-ink flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-md p-3.5 transition-shadow duration-150 hover:shadow-md"
                >
                  <IntegrationIcon
                    iconKey={tile.iconKey}
                    className={`h-6 w-6 ${tile.greenIcon ? 'text-success' : 'text-brand-forest'}`}
                  />
                  <span className="font-label text-label-sm whitespace-nowrap">{tile.name}</span>
                </motion.div>
              ))}
            </div>

            <SmartLink
              href={home.integrationsCtaTo || '/integrations'}
              className="text-brand-lime font-label text-label-md inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap hover:underline"
            >
              <span>{home.integrationsCtaLabel || 'Browse all 9 certified connectors'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </SmartLink>
          </div>
        </section>
      )}

      {/* Section 04: Attributable Customer Proof & Platform Scale */}
      {!hidden.testimonial && (
        <section className="bg-brand-surface px-4 pt-4 pb-14 sm:px-8 sm:pb-20 lg:px-12">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Customer Evidence Block */}
            <div className="bg-brand-surface-sage border-brand-border flex flex-col justify-between gap-6 rounded-lg border p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-4">
                <Quote className="text-brand-forest h-7 w-7" aria-hidden="true" />
                <blockquote className="font-headline text-headline-sm sm:text-headline-md text-brand-ink leading-snug text-pretty">
                  {home.testimonialQuote}
                </blockquote>
              </div>

              <div className="border-brand-border flex flex-col items-start justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <OptimizedImage
                    media={home.testimonialMedia}
                    width={88}
                    height={88}
                    className="border-brand-border h-11 w-11 shrink-0 rounded-full border object-cover"
                    fallbackClassName="w-11 h-11 rounded-full border border-brand-border text-label-sm"
                  />
                  <div>
                    <p className="font-title text-title-md text-brand-ink">
                      {home.testimonialAuthor}
                    </p>
                    <p className="font-body text-body-sm text-brand-ink-muted">
                      {home.testimonialRole}
                    </p>
                  </div>
                </div>
                {home.testimonialBadge && (
                  <span className="text-brand-forest font-mono text-xs font-medium tabular-nums">
                    {home.testimonialBadge}
                  </span>
                )}
              </div>
            </div>

            {/* Quantified Platform Scale Strip */}
            <div className="bg-brand-surface border-brand-border divide-brand-border flex flex-col justify-between divide-y rounded-lg border lg:col-span-5">
              {home.stats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between gap-4 px-6 py-5">
                  <span className="font-body text-body-md text-brand-ink-muted">{stat.label}</span>
                  <span className="font-headline text-headline-md sm:text-headline-lg text-brand-ink shrink-0 tabular-nums">
                    {stat.value}
                  </span>
                </div>
              ))}
              {home.complianceLine && (
                <div className="bg-brand-surface-sage/60 flex items-center gap-2.5 px-6 py-4">
                  <CheckCircle2 className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm text-brand-ink-muted">
                    {home.complianceLine}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 05: Tailored Industry Fit */}
      {!hidden.industries && industries.length > 0 && (
        <section className="bg-brand-surface-sage border-brand-border border-t px-4 py-12 sm:px-8 sm:py-14 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                  {home.industriesEyebrow || '05. INDUSTRY PLAYBOOKS'}
                </span>
                <h2 className="font-headline text-headline-md text-brand-ink text-balance">
                  {home.industriesHeadline ||
                    'Configured for bakeries, restaurants, retail & plants'}
                </h2>
              </div>
              <SmartLink
                href={home.industriesCtaTo || '/industries'}
                className="text-brand-forest font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap hover:underline"
              >
                <span>{home.industriesCtaLabel || 'Explore all industry guides'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </SmartLink>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {industries.slice(0, 4).map((ind) => (
                <Link
                  key={ind.slug}
                  to="/industries/$slug"
                  params={{slug: ind.slug}}
                  onClick={() =>
                    trackNavigationClick({
                      label: ind.name,
                      destination: `/industries/${ind.slug}`,
                      area: 'section',
                    })
                  }
                  className="group bg-brand-surface border-brand-border hover:border-brand-forest flex flex-col justify-between gap-3 rounded-lg border p-5 transition-colors duration-150"
                >
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-title text-title-md text-brand-ink group-hover:text-brand-forest transition-colors">
                      {ind.name}
                    </h3>
                    <p className="font-body text-body-sm text-brand-ink-muted line-clamp-2">
                      {ind.summary}
                    </p>
                  </div>
                  <span className="font-label text-label-sm text-brand-forest inline-flex items-center gap-1">
                    <span>{home.industryCardCtaLabel || 'See how Scace fits'}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About + FAQ: answer-first content for search engines and AI assistants */}
      {!hidden.faq && (home.aboutSummary || (home.faqs?.length ?? 0) > 0) && (
        <section
          aria-labelledby="home-faq-heading"
          className="bg-brand-surface border-brand-border border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto flex max-w-[860px] flex-col gap-6">
            <h2
              id="home-faq-heading"
              className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance"
            >
              {home.faqHeading || 'Scace POS & ERP: common questions'}
            </h2>
            {home.aboutSummary && (
              <p className="font-body text-body-md text-brand-ink-muted text-pretty">
                {home.aboutSummary}
              </p>
            )}
            <div className="flex flex-col gap-3">
              {(home.faqs ?? []).map((faq) => (
                <details
                  key={faq.question}
                  className="border-brand-border bg-brand-surface-sage rounded-md border p-4"
                >
                  <summary className="font-label text-label-lg text-brand-ink cursor-pointer">
                    {faq.question}
                  </summary>
                  <p className="font-body text-body-md text-brand-ink-muted mt-2 text-pretty">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pre-Footer Enterprise Conversion Banner */}
      {!preFooter.hidden && (
        <section className="bg-brand-forest-deep text-brand-on-dark border-brand-border-dark border-b px-4 py-12 sm:px-8 sm:py-14 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-on-dark max-w-[520px] text-balance">
                {preFooter.headlinePrefix}{' '}
                <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                  {preFooter.headlineAccent}
                </span>{' '}
                {preFooter.headlineSuffix}
              </h2>
              {preFooter.description && (
                <p className="font-body text-body-sm text-brand-on-dark-muted">
                  {preFooter.description}
                </p>
              )}
            </div>
            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              {preFooter.secondaryCtaLabel && preFooter.secondaryCtaTo && (
                <SmartLink
                  href={preFooter.secondaryCtaTo}
                  onClick={() =>
                    trackNavigationClick({
                      label: preFooter.secondaryCtaLabel,
                      destination: preFooter.secondaryCtaTo,
                      area: 'cta_banner',
                    })
                  }
                  className="bg-brand-surface text-brand-ink hover:bg-brand-surface-sage font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm px-6 py-3 whitespace-nowrap transition-colors"
                >
                  {preFooter.secondaryCtaLabel}
                </SmartLink>
              )}
              {preFooter.primaryCtaLabel && preFooter.primaryCtaTo && (
                <SmartLink
                  href={preFooter.primaryCtaTo}
                  onClick={() =>
                    trackNavigationClick({
                      label: preFooter.primaryCtaLabel,
                      destination: preFooter.primaryCtaTo,
                      area: 'cta_banner',
                    })
                  }
                  className="bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm px-6 py-3 font-semibold whitespace-nowrap transition-colors"
                >
                  {preFooter.primaryCtaLabel}
                </SmartLink>
              )}
            </div>
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
