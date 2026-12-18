import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useMemo, useState} from 'react';
import {RevealBlock, SCACE_EASE, SCACE_SPRING} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, mergeRouteSeo, SCACE_ORGANIZATION_JSONLD} from '@/lib/seo';
import type {SolutionCategory} from '@/lib/types';
import {SEED_HOME_PAGE, SEED_INDUSTRIES, SEED_SITE_SETTINGS, SEED_SOLUTIONS} from '@/sanity/seed';
import {getSolutionsPageFn} from '@/server/cms.functions';

export const Route = createFileRoute('/solutions')({
  loader: () => getSolutionsPageFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo,
      settings,
      fallbackTitle: 'Solutions — Scace Modular Apps & Built-In Core Ledger',
      fallbackDescription:
        'Deploy Scace POS, Production BOMs, Workforce Android, Automated Replenishment, KRA eTIMS Finance, and Zero-Trust Governance on one core operations ledger.',
      path: '/solutions',
      keywords: [
        'Scace solutions',
        'M-Pesa POS',
        'bakery production BOM',
        'Workforce Android',
        'KRA eTIMS',
      ],
      jsonLd: [
        SCACE_ORGANIZATION_JSONLD,
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Solutions', path: '/solutions'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: SolutionsPage,
});

const CATEGORY_TABS: Array<'All Options' | SolutionCategory> = [
  'All Options',
  'Front-of-House & Retail',
  'Manufacturing & Supply',
  'People & Compliance',
];

const BUILT_IN_PILLARS = [
  {
    title: 'Multi-Branch Stock Transfers',
    detail: 'Two-step dispatch reserve and destination QC sign-off across warehouses and stores.',
  },
  {
    title: 'Ksh Weighted-Average Ledger',
    detail: 'Live stock valuation, margin tracking, and automated COGS posting on every movement.',
  },
  {
    title: 'Supplier Payables & GRNs',
    detail: 'Match supplier invoices cleanly against received quantities and short-shipment logs.',
  },
  {
    title: 'POS & Printer Fleet Registry',
    detail: 'Enroll branch Android terminals, receipt printers, and eTIMS control units centrally.',
  },
];

function SolutionsPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const modules = Array.isArray(loaderData?.modules) ? loaderData.modules : SEED_SOLUTIONS;
  const industries = Array.isArray(loaderData?.industries)
    ? loaderData.industries
    : SEED_INDUSTRIES;

  const [activeCategory, setActiveCategory] = useState<'All Options' | SolutionCategory>(
    'All Options',
  );

  const visibleModules = useMemo(() => {
    if (activeCategory === 'All Options') {
      return modules;
    }
    return modules.filter((mod) => mod.category === activeCategory);
  }, [activeCategory, modules]);

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Enterprise Asymmetric Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <RevealBlock immediate className="flex flex-col gap-5 lg:col-span-7">
            <div className="font-label text-label-sm text-brand-forest flex flex-wrap items-center gap-2 font-semibold tracking-wide uppercase">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SCACE MODULAR ARCHITECTURE</span>
              <span aria-hidden="true" className="text-brand-border-dark/40">
                ·
              </span>
              <span className="text-brand-ink-muted font-normal normal-case">
                Core Ledger Built In
              </span>
            </div>

            <h1 className="font-headline text-headline-lg sm:text-display-lg text-brand-ink text-balance">
              One core operations platform,{' '}
              <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                six specialized
              </span>{' '}
              workflows
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[58ch] leading-relaxed text-pretty">
              Unlike legacy software where stock, POS, and production require fragile ERP
              connectors, Scace IS your central operations ledger. Turn on the exact front-of-house,
              manufacturing, tax, and workforce options your branches need—everything writes to the
              same real-time data model.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                to="/demo"
                onClick={() =>
                  trackNavigationClick({
                    label: 'Schedule Walkthrough',
                    destination: '/demo',
                    area: 'hero',
                  })
                }
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-colors"
              >
                <span>Schedule Live Walkthrough</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/industries"
                onClick={() =>
                  trackNavigationClick({
                    label: 'Explore Industry Playbooks',
                    destination: '/industries',
                    area: 'hero',
                  })
                }
                className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg inline-flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-colors"
              >
                Browse Industry Playbooks
              </Link>
            </div>
          </RevealBlock>

          {/* Core Platform Foundation Architecture Card */}
          <RevealBlock delay={0.05} immediate className="lg:col-span-5">
            <div className="bg-brand-forest-deep text-brand-on-dark border-brand-border-dark flex flex-col gap-5 rounded-lg border p-6 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="text-brand-lime font-mono text-xs font-semibold uppercase">
                  BUILT-IN FOUNDATION
                </span>
                <span className="font-mono text-xs text-white/75 tabular-nums">
                  Included in Every Plan
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="font-headline text-headline-sm text-white">
                  Core Scace Operations Ledger
                </h2>
                <p className="font-body text-body-sm text-brand-on-dark-muted text-pretty">
                  Not a paid add-on or external ERP integration—every Scace workspace ships with
                  multi-branch inventory, supplier POs, and live Ksh accounting at its core.
                </p>
              </div>

              <div className="border-brand-border-dark grid grid-cols-2 gap-3 border-y py-4">
                <div>
                  <p className="font-mono text-xs text-white/70">Sync Latency</p>
                  <p className="font-headline text-headline-sm text-brand-lime tabular-nums">
                    &lt; 250ms
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs text-white/70">Branches Synced</p>
                  <p className="font-headline text-headline-sm text-white tabular-nums">
                    Unlimited
                  </p>
                </div>
              </div>

              <Link
                to="/erp"
                onClick={() =>
                  trackNavigationClick({
                    label: 'Open Core Ledger Workspace',
                    destination: '/erp',
                    area: 'hero',
                  })
                }
                className="bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-label text-label-md inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-4 py-2.5 font-semibold whitespace-nowrap transition-colors"
              >
                <span>Open Core Ledger Workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Built-in Core Pillars Strip */}
      <section className="bg-brand-surface border-brand-border border-b px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
                INCLUDED IN EVERY WORKSPACE
              </span>
              <h2 className="font-headline text-headline-md text-brand-ink mt-1">
                Core inventory &amp; branch control comes standard
              </h2>
            </div>
            <span className="text-mono-sm text-brand-ink-muted font-mono">
              Zero ERP connector fees
            </span>
          </div>

          <div className="border-brand-border bg-brand-surface-sage divide-brand-border grid grid-cols-1 divide-y overflow-hidden rounded-lg border sm:grid-cols-2 sm:divide-x sm:divide-y lg:grid-cols-4 lg:divide-y-0">
            {BUILT_IN_PILLARS.map((pillar) => (
              <div key={pillar.title} className="flex flex-col gap-2 p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-brand-ink">{pillar.title}</h3>
                </div>
                <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Modular Options Catalog */}
      <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
                CONFIGURABLE SCACE OPTIONS ({visibleModules.length})
              </span>
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink">
                Choose the operational options your teams run daily
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter Scace solution options"
              className="bg-brand-surface-sage border-brand-border flex max-w-full gap-1 overflow-x-auto rounded-md border p-1 sm:flex-wrap"
            >
              {CATEGORY_TABS.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveCategory(category);
                      trackEvent('solutions_category_selected', {category});
                    }}
                    className={`font-label text-label-sm relative min-h-[40px] shrink-0 rounded-sm px-3.5 py-2 whitespace-nowrap transition-colors duration-150 ${
                      isSelected
                        ? 'text-brand-surface font-semibold'
                        : 'text-brand-ink-muted hover:text-brand-ink'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="solutions-category-bg"
                        transition={SCACE_SPRING}
                        className="bg-brand-forest absolute inset-0 rounded-sm"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visibleModules.map((mod) => (
                <motion.article
                  layout
                  key={mod.id}
                  id={mod.slug}
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, scale: 0.98}}
                  transition={{duration: 0.2, ease: SCACE_EASE}}
                  className="bg-brand-surface-sage border-brand-border flex flex-col justify-between gap-6 rounded-lg border p-6 transition-shadow duration-150 hover:shadow-sm sm:p-7"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-mono-sm text-brand-forest font-mono font-semibold">
                        {mod.code}
                      </span>
                      {mod.category && (
                        <span className="text-mono-sm text-brand-ink-muted font-mono">
                          {mod.category}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <h3 className="font-headline text-headline-md text-brand-ink">{mod.title}</h3>
                      <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed text-pretty">
                        {mod.description}
                      </p>
                    </div>

                    {Array.isArray(mod.highlights) && mod.highlights.length > 0 && (
                      <ul className="border-brand-border/80 flex flex-col gap-2 border-t pt-3">
                        {mod.highlights.map((item) => (
                          <li
                            key={item}
                            className="font-body text-body-sm text-brand-ink flex items-start gap-2"
                          >
                            <CheckCircle2
                              className="text-brand-forest mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(Array.isArray(mod.tags) ? mod.tags : []).map((tag) => (
                        <span
                          key={tag}
                          className="bg-brand-surface border-brand-border font-label text-label-sm text-brand-ink-muted rounded-xs border px-2.5 py-1"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Option Live Metric & Action Block */}
                  <div
                    className={`flex flex-col gap-3 rounded-md p-5 ${
                      mod.darkAccent
                        ? 'bg-brand-forest-deep text-brand-on-dark'
                        : 'bg-brand-surface border-brand-border border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-label text-label-md ${
                          mod.darkAccent ? 'text-white/90' : 'text-brand-ink'
                        }`}
                      >
                        {mod.metricLabel}
                      </span>
                      <span
                        className={
                          mod.darkAccent
                            ? 'text-brand-lime font-mono text-xs font-semibold whitespace-nowrap'
                            : 'text-success font-mono text-xs font-semibold whitespace-nowrap'
                        }
                      >
                        {mod.metricBadge}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={`font-headline text-headline-md tabular-nums ${
                          mod.darkAccent ? 'text-white' : 'text-brand-ink'
                        }`}
                      >
                        {mod.metricValue}
                      </p>
                      <p
                        className={`text-mono-sm font-mono tabular-nums ${
                          mod.darkAccent ? 'text-brand-on-dark-muted' : 'text-brand-ink-muted'
                        }`}
                      >
                        {mod.metricSubtext}
                      </p>
                    </div>

                    {mod.ctaTo.startsWith('http') ? (
                      <a
                        href={mod.ctaTo}
                        onClick={() =>
                          trackNavigationClick({
                            label: mod.ctaLabel,
                            destination: mod.ctaTo,
                            area: 'section',
                          })
                        }
                        className={`font-label text-label-md mt-1 flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-4 py-2.5 whitespace-nowrap transition-colors ${
                          mod.darkAccent
                            ? 'bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-semibold'
                            : 'bg-brand-forest text-brand-surface hover:bg-brand-forest-hover'
                        }`}
                      >
                        <span>{mod.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={mod.ctaTo as '/pos'}
                        onClick={() =>
                          trackNavigationClick({
                            label: mod.ctaLabel,
                            destination: mod.ctaTo,
                            area: 'section',
                          })
                        }
                        className={`font-label text-label-md mt-1 flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-4 py-2.5 whitespace-nowrap transition-colors ${
                          mod.darkAccent
                            ? 'bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-semibold'
                            : 'bg-brand-forest text-brand-surface hover:bg-brand-forest-hover'
                        }`}
                      >
                        <span>{mod.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Industry Playbooks Showcase Band */}
      <section className="bg-brand-surface-sage border-brand-border border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-brand-forest inline-flex items-center gap-1.5 font-semibold uppercase">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>TAILORED INDUSTRY FIT</span>
              </span>
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                See how Scace runs inside your exact industry
              </h2>
            </div>
            <Link
              to="/industries"
              onClick={() =>
                trackNavigationClick({
                  label: 'All Industry Playbooks',
                  destination: '/industries',
                  area: 'section',
                })
              }
              className="text-brand-forest font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap hover:underline"
            >
              <span>Compare all 4 verticals</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {industries.map((industry) => (
              <Link
                key={industry.id}
                to="/industries/$slug"
                params={{slug: industry.slug}}
                onClick={() =>
                  trackNavigationClick({
                    label: industry.name,
                    destination: `/industries/${industry.slug}`,
                    area: 'section',
                  })
                }
                className="group bg-brand-surface border-brand-border hover:border-brand-forest flex flex-col justify-between gap-4 rounded-lg border p-5 transition-colors duration-150"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-mono-sm text-brand-forest font-mono uppercase">
                      {industry.slug}
                    </span>
                    <Store className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                  </div>
                  <h3 className="font-headline text-headline-sm text-brand-ink group-hover:text-brand-forest transition-colors">
                    {industry.name}
                  </h3>
                  <p className="font-body text-body-sm text-brand-ink-muted line-clamp-3">
                    {industry.summary}
                  </p>
                </div>

                <div className="border-brand-border/70 flex items-center justify-between border-t pt-3">
                  <span className="text-brand-ink font-mono text-xs font-semibold tabular-nums">
                    {industry.heroMetrics[0]?.value} {industry.heroMetrics[0]?.label}
                  </span>
                  <ArrowRight
                    className="text-brand-forest h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>

          {/* Field Operations Visual Banner */}
          <div className="bg-brand-surface border-brand-border grid grid-cols-1 items-stretch overflow-hidden rounded-lg border lg:grid-cols-12">
            <div className="flex flex-col justify-center gap-3 p-6 sm:p-8 lg:col-span-6">
              <span className="text-mono-sm text-brand-forest inline-flex items-center gap-1.5 font-mono uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>IN THE FIELD · EAST AFRICA</span>
              </span>
              <h2 className="font-headline text-headline-md text-brand-ink">
                Built for real counters, ovens, kitchens, and depots
              </h2>
              <p className="font-body text-body-sm text-brand-ink-muted text-pretty">
                Whether running morning sourdough bakes, evening restaurant service, or multi-till
                retail queues in Westlands, Scace keeps stock counts, fiscal receipts, and shift
                handoffs aligned automatically.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/demo"
                  className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm px-5 py-2.5 whitespace-nowrap"
                >
                  Book a Storefront Walkthrough
                </Link>
                <Link
                  to="/downloads"
                  className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-muted font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm border px-5 py-2.5 whitespace-nowrap"
                >
                  Download Android &amp; POS Apps
                </Link>
                <a
                  href="https://auth.scace.io/sign-up"
                  className="border-brand-border bg-brand-surface-sage text-brand-ink hover:bg-brand-surface-muted font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm border px-5 py-2.5 whitespace-nowrap"
                >
                  Start 14-Day Free Trial
                </a>
              </div>
            </div>
            <div className="min-h-[240px] lg:col-span-6">
              <OptimizedImage
                media={SEED_HOME_PAGE.showcaseMedia}
                width={960}
                height={540}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-full w-full object-cover"
                fallbackClassName="w-full h-full min-h-[240px] text-headline-md"
              />
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
