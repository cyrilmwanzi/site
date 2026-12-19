import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  Minus,
  PackageCheck,
  Plus,
  Quote,
  ShieldCheck,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useMemo, useRef, useState} from 'react';
import {RevealBlock, SCACE_EASE} from '@/components/MotionPrimitives';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick, useTrackSectionView} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import type {ProductionBatchItem} from '@/lib/types';
import {SEED_PRODUCTION_PAGE, SEED_SITE_SETTINGS, SEED_SUITE_DATA} from '@/sanity/seed';
import {getSuiteDataFn} from '@/server/cms.functions';

export const Route = createFileRoute('/production')({
  loader: () => getSuiteDataFn({data: {routePath: '/production'}}),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    const productionPage = loaderData?.productionPage ?? SEED_PRODUCTION_PAGE;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo ?? productionPage.seo,
      settings,
      fallbackTitle: 'Scace Production Floor — Recipe BOMs & Quality Yield',
      fallbackDescription:
        'Eliminate raw-material shrinkage with automated multi-level BOM drawdowns, live station yield tracking, and batch QC sign-off synced to Scace.',
      path: '/production',
      jsonLd: [
        buildOrganizationJsonLd(settings),
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Solutions', path: '/solutions'},
            {name: 'Scace Production', path: '/production'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: ProductionFloorPage,
});

type BatchStatusFilter = 'All' | 'In Progress' | 'QC Pending' | 'Passed';

const STATUS_FILTERS: BatchStatusFilter[] = ['All', 'In Progress', 'QC Pending', 'Passed'];

const RECIPE_TEMPLATES = [
  {
    name: 'Artisan Brioche Loaf Run',
    lineName: 'Line B · Deck Oven 2',
    targetUnits: 200,
    ingredients: [
      {name: 'T45 Pastry Flour', qtyRequired: '54.0 kg', deducted: true},
      {name: 'Cultured Butter', qtyRequired: '18.5 kg', deducted: true},
      {name: 'Pasteurized Farm Eggs', qtyRequired: '14.0 kg', deducted: false},
    ],
  },
  {
    name: 'Spiced Masala Chai Extraction',
    lineName: 'Line C · Steeping Tank 1',
    targetUnits: 160,
    ingredients: [
      {name: 'Kericho Black Tea Blend', qtyRequired: '12.0 kg', deducted: true},
      {name: 'Whole Cardamom & Ginger', qtyRequired: '4.2 kg', deducted: false},
      {name: 'Triple-Filtered Water', qtyRequired: '150.0 L', deducted: false},
    ],
  },
];

function ProductionFloorPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const productionPage = loaderData?.productionPage ?? SEED_PRODUCTION_PAGE;
  const hidden = productionPage.hiddenSections ?? {};
  const initialBatches = Array.isArray(loaderData?.suite?.productionBatches)
    ? loaderData.suite.productionBatches
    : SEED_SUITE_DATA.productionBatches;

  const workbenchRef = useRef<HTMLElement | null>(null);
  const proofRef = useRef<HTMLElement | null>(null);
  useTrackSectionView(workbenchRef, 'production_workbench', 'Production Floor & BOM Workbench');
  useTrackSectionView(
    proofRef,
    'production_conversion_proof',
    'Production Value Proof & Trial CTA',
  );

  const [batches, setBatches] = useState<ProductionBatchItem[]>(initialBatches);
  const [statusFilter, setStatusFilter] = useState<BatchStatusFilter>('All');
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    initialBatches[1]?.id ?? initialBatches[0]?.id ?? 'batch-409',
  );
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [templateIdx, setTemplateIdx] = useState(0);
  const [customTargetUnits, setCustomTargetUnits] = useState(200);
  const [qcChecks, setQcChecks] = useState<Record<string, boolean>>({
    weight: true,
    temp: true,
    seal: false,
  });

  const visibleBatches = useMemo(() => {
    if (statusFilter === 'All') return batches;
    return batches.filter((b) => b.status === statusFilter);
  }, [batches, statusFilter]);

  const activeBatch =
    visibleBatches.find((b) => b.id === selectedBatchId) ?? visibleBatches[0] ?? batches[0];

  const avgYield = useMemo(() => {
    if (batches.length === 0) return '0.0';
    const sum = batches.reduce((acc, b) => acc + b.yieldPercent, 0);
    return (sum / batches.length).toFixed(1);
  }, [batches]);

  const totalTargetUnits = useMemo(
    () => batches.reduce((acc, b) => acc + b.targetUnits, 0),
    [batches],
  );

  const selectBatch = (batch: ProductionBatchItem) => {
    setSelectedBatchId(batch.id);
    trackEvent('production_batch_selected', {
      batchCode: batch.batchCode,
      recipeName: batch.recipeName,
      status: batch.status,
    });
  };

  const toggleIngredientDeducted = (batchId: string, ingName: string) => {
    trackEvent('production_bom_toggled', {batchId, ingredient: ingName});
    setBatches((prev) =>
      prev.map((batch) =>
        batch.id === batchId
          ? {
              ...batch,
              ingredients: batch.ingredients.map((ing) =>
                ing.name === ingName ? {...ing, deducted: !ing.deducted} : ing,
              ),
            }
          : batch,
      ),
    );
  };

  const deductAllIngredients = (batchId: string) => {
    trackEvent('production_bom_deducted_all', {batchId});
    setBatches((prev) =>
      prev.map((batch) =>
        batch.id === batchId
          ? {
              ...batch,
              ingredients: batch.ingredients.map((ing) => ({...ing, deducted: true})),
            }
          : batch,
      ),
    );
  };

  const adjustBatchYield = (batchId: string, delta: number) => {
    setBatches((prev) =>
      prev.map((batch) => {
        if (batch.id !== batchId) return batch;
        const nextYield = Number(
          Math.min(100, Math.max(82, batch.yieldPercent + delta)).toFixed(1),
        );
        trackEvent('production_yield_adjusted', {
          batchId,
          batchCode: batch.batchCode,
          nextYieldPercent: nextYield,
        });
        return {...batch, yieldPercent: nextYield};
      }),
    );
  };

  const passBatchQc = (batchId: string) => {
    const target = batches.find((b) => b.id === batchId);
    trackEvent('production_batch_qc_approved', {
      batchId,
      batchCode: target?.batchCode,
      yieldPercent: target?.yieldPercent,
      targetUnits: target?.targetUnits,
    });
    setBatches((prev) =>
      prev.map((batch) =>
        batch.id === batchId
          ? {
              ...batch,
              status: 'Passed',
              ingredients: batch.ingredients.map((ing) => ({...ing, deducted: true})),
            }
          : batch,
      ),
    );
  };

  const handleScheduleBatch = () => {
    const template = RECIPE_TEMPLATES[templateIdx] ?? RECIPE_TEMPLATES[0];
    const nextNum = 412 + batches.length;
    const created: ProductionBatchItem = {
      id: `batch-${nextNum}`,
      batchCode: `Batch #B-${nextNum}`,
      recipeName: template.name,
      lineName: template.lineName,
      targetUnits: Math.max(40, customTargetUnits),
      yieldPercent: 98.0,
      status: 'In Progress',
      ingredients: template.ingredients.map((ing) => ({...ing})),
    };
    trackEvent('production_batch_started', {
      batchCode: created.batchCode,
      recipeName: created.recipeName,
      targetUnits: created.targetUnits,
    });
    setBatches((prev) => [created, ...prev]);
    setStatusFilter('All');
    setSelectedBatchId(created.id);
    setShowScheduleForm(false);
  };

  const scrollToWorkbench = () => {
    trackEvent('production_jump_to_workbench', {source: 'hero_secondary_cta'});
    workbenchRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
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
              <span>{productionPage.heroEyebrow}</span>
            </div>

            <h1 className="font-headline text-brand-ink text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:text-[2.625rem] lg:text-[3rem]">
              {productionPage.heroHeadlinePrefix}{' '}
              <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                {productionPage.heroHeadlineAccent}
              </span>{' '}
              {productionPage.heroHeadlineSuffix}
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[56ch] leading-relaxed text-pretty">
              {productionPage.heroDescription}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <SmartLink
                href={productionPage.primaryCtaTo}
                onClick={() => {
                  trackEvent('cta_clicked', {
                    source: 'production_hero',
                    label: productionPage.primaryCtaLabel,
                  });
                  trackNavigationClick({
                    label: productionPage.primaryCtaLabel,
                    destination: productionPage.primaryCtaTo,
                    area: 'hero',
                  });
                }}
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
              >
                <span>{productionPage.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </SmartLink>
              {productionPage.secondaryCtaTo.startsWith('#') ? (
                <button
                  type="button"
                  onClick={scrollToWorkbench}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  {productionPage.secondaryCtaLabel}
                </button>
              ) : (
                <SmartLink
                  href={productionPage.secondaryCtaTo}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  {productionPage.secondaryCtaLabel}
                </SmartLink>
              )}
            </div>

            <div className="font-body text-body-sm text-brand-ink-muted border-brand-border/70 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t pt-4">
              {(productionPage.trustItems.length > 0
                ? productionPage.trustItems
                : SEED_PRODUCTION_PAGE.trustItems
              ).map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  {idx === 0 && (
                    <ShieldCheck
                      className="text-brand-forest h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </RevealBlock>

          {/* Deep Forest Manufacturing Benchmark Anchor */}
          <RevealBlock delay={0.05} immediate className="flex flex-col lg:col-span-6">
            <div className="bg-brand-forest-deep text-brand-on-dark border-brand-border-dark flex flex-1 flex-col justify-between gap-6 rounded-lg border p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm text-brand-lime font-semibold tracking-wide">
                  {productionPage.benchmarkLabel}
                </span>
                <span className="font-mono text-xs text-white/80 tabular-nums">
                  {batches.length} Active Runs · {totalTargetUnits} Target Units
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="bg-brand-forest-surface rounded-md border border-white/10 p-4">
                  <p className="font-body text-xs text-white/75">Fleet Avg Yield</p>
                  <p className="text-brand-lime mt-1 font-mono text-2xl font-bold tabular-nums">
                    {avgYield}%
                  </p>
                </div>
                <div className="bg-brand-forest-surface rounded-md border border-white/10 p-4">
                  <p className="font-body text-xs text-white/75">Shrinkage Drop</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                    {productionPage.benchmarkHeadline.split(' ')[0] || '-14.2%'}
                  </p>
                </div>
                <div className="bg-brand-forest-surface rounded-md border border-white/10 p-4">
                  <p className="font-body text-xs text-white/75">QC Pass Rate</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                    {productionPage.benchmarkSubtext.split(' ')[0] || '99.4%'}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-white/10 border-t border-white/10 pt-2">
                {batches.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-label truncate font-medium text-white">
                        {b.batchCode} · {b.recipeName}
                      </p>
                      <p className="truncate text-white/70">{b.lineName}</p>
                    </div>
                    <span className="text-brand-lime shrink-0 font-mono font-semibold tabular-nums">
                      {b.yieldPercent}% yield
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Section 01: Interactive Production Floor & BOM Workbench */}
      {!hidden.workbench && (
        <section
          id="production-workbench"
          ref={workbenchRef}
          className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6 sm:gap-8">
            <div className="border-brand-border flex flex-col justify-between gap-4 border-b pb-5 md:flex-row md:items-end">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                  {productionPage.workbenchEyebrow}
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                  {productionPage.workbenchHeadline}
                </h2>
                <p className="font-body text-body-sm text-brand-ink-muted max-w-[60ch]">
                  {productionPage.workbenchDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !showScheduleForm;
                    setShowScheduleForm(next);
                    trackEvent('production_schedule_drawer_toggled', {open: next});
                  }}
                  className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 rounded-sm px-4 py-2 whitespace-nowrap transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Schedule Batch Run</span>
                </button>
                <Link
                  to="/workforce"
                  onClick={() =>
                    trackNavigationClick({
                      label: 'View Workforce Shifts',
                      destination: '/workforce',
                      area: 'section',
                    })
                  }
                  className="border-brand-border bg-brand-surface-sage text-brand-ink hover:bg-brand-surface-muted font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm border px-4 py-2 whitespace-nowrap"
                >
                  View Workforce Shifts →
                </Link>
              </div>
            </div>

            {/* Optional New Batch Drawer */}
            <AnimatePresence initial={false}>
              {showScheduleForm && (
                <motion.div
                  key="schedule-batch-drawer"
                  initial={{opacity: 0, height: 0}}
                  animate={{opacity: 1, height: 'auto'}}
                  exit={{opacity: 0, height: 0}}
                  transition={{duration: 0.2, ease: SCACE_EASE}}
                  className="overflow-hidden"
                >
                  <div className="bg-brand-surface-sage border-brand-border grid grid-cols-1 items-end gap-4 rounded-lg border p-5 sm:grid-cols-12">
                    <div className="flex flex-col gap-1.5 sm:col-span-5">
                      <label
                        htmlFor="recipeTemplate"
                        className="font-label text-label-sm text-brand-ink"
                      >
                        Recipe BOM Template
                      </label>
                      <select
                        id="recipeTemplate"
                        value={templateIdx}
                        onChange={(e) => setTemplateIdx(Number(e.target.value))}
                        className="border-brand-border bg-brand-surface font-body text-body-sm text-brand-ink min-h-[44px] rounded-sm border px-3 py-2 focus:ring-0"
                      >
                        {RECIPE_TEMPLATES.map((tpl, idx) => (
                          <option key={tpl.name} value={idx}>
                            {tpl.name} ({tpl.lineName})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-3">
                      <label
                        htmlFor="targetUnitsInput"
                        className="font-label text-label-sm text-brand-ink"
                      >
                        Target Units (pcs)
                      </label>
                      <input
                        id="targetUnitsInput"
                        type="number"
                        min={40}
                        max={2000}
                        value={customTargetUnits}
                        onChange={(e) => setCustomTargetUnits(Number(e.target.value) || 100)}
                        className="border-brand-border bg-brand-surface text-mono-sm text-brand-ink min-h-[44px] rounded-sm border px-3 py-2 font-mono focus:ring-0"
                      />
                    </div>
                    <div className="flex gap-2 sm:col-span-4 sm:justify-end">
                      <button
                        type="button"
                        onClick={handleScheduleBatch}
                        className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md min-h-[44px] flex-1 rounded-sm px-4 py-2 whitespace-nowrap sm:flex-none"
                      >
                        Start Floor Batch
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Status Filter Bar */}
            <div
              role="tablist"
              aria-label="Filter production batches by status"
              className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
            >
              {STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                const count =
                  status === 'All'
                    ? batches.length
                    : batches.filter((b) => b.status === status).length;
                return (
                  <button
                    key={status}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setStatusFilter(status);
                      trackEvent('production_filter_selected', {status});
                    }}
                    className={`font-label text-label-sm min-h-[40px] shrink-0 rounded-sm px-3.5 py-2 whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-brand-forest text-brand-surface font-semibold'
                        : 'bg-brand-surface-sage border-brand-border text-brand-ink-muted hover:text-brand-ink border'
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>

            {/* Interactive Batch Queue + Inspector Grid */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Batch Selector Queue */}
              <div className="flex flex-col gap-3 lg:col-span-5">
                {visibleBatches.map((batch) => {
                  const isSelected = activeBatch?.id === batch.id;
                  const deductedCount = batch.ingredients.filter((i) => i.deducted).length;
                  return (
                    <button
                      key={batch.id}
                      type="button"
                      aria-label={`Inspect ${batch.batchCode}: ${batch.recipeName}`}
                      onClick={() => selectBatch(batch)}
                      aria-pressed={isSelected}
                      className={`flex flex-col gap-3 rounded-lg border p-5 text-left transition-all duration-150 ${
                        isSelected
                          ? 'bg-brand-surface-sage border-brand-forest shadow-xs'
                          : 'bg-brand-surface border-brand-border hover:border-brand-forest/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-mono-sm text-brand-forest inline-flex items-center gap-1.5 font-mono font-medium">
                          <Factory className="h-4 w-4" aria-hidden="true" />
                          {batch.batchCode}
                        </span>
                        <span
                          className={`font-label text-label-sm rounded px-2.5 py-0.5 whitespace-nowrap ${
                            batch.status === 'Passed'
                              ? 'bg-success-container text-on-success-container'
                              : batch.status === 'QC Pending'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-brand-surface text-brand-ink border-brand-border border'
                          }`}
                        >
                          {batch.status}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-headline text-headline-sm text-brand-ink">
                          {batch.recipeName}
                        </h3>
                        <p className="font-body text-body-sm text-brand-ink-muted">
                          {batch.lineName}
                        </p>
                      </div>

                      <div className="border-brand-border/70 text-mono-sm flex items-center justify-between border-t pt-2.5 font-mono tabular-nums">
                        <span className="text-brand-ink">
                          {batch.targetUnits} pcs · {batch.yieldPercent}% yield
                        </span>
                        <span className="text-brand-ink-muted">
                          BOM {deductedCount}/{batch.ingredients.length}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Batch Inspector Panel */}
              {activeBatch && (
                <motion.div
                  key={activeBatch.id}
                  initial={{opacity: 0.78, y: 4}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.16, ease: SCACE_EASE}}
                  className="bg-brand-surface-sage border-brand-border flex flex-col gap-6 rounded-lg border p-5 sm:p-7 lg:col-span-7"
                >
                  <div className="border-brand-border flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                    <div>
                      <div className="text-mono-sm text-brand-forest flex items-center gap-2 font-mono">
                        <span>{activeBatch.batchCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeBatch.lineName}</span>
                      </div>
                      <h3 className="font-headline text-headline-md text-brand-ink mt-1">
                        {activeBatch.recipeName}
                      </h3>
                    </div>

                    <span
                      className={`font-label text-label-sm rounded px-3 py-1 whitespace-nowrap ${
                        activeBatch.status === 'Passed'
                          ? 'bg-success-container text-on-success-container'
                          : activeBatch.status === 'QC Pending'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-brand-surface text-brand-ink border-brand-border border'
                      }`}
                    >
                      {activeBatch.status}
                    </span>
                  </div>

                  {/* Live Yield & Output Metrics */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="bg-brand-surface border-brand-border rounded-md border p-4">
                      <span className="font-label text-label-sm text-brand-ink-muted">
                        Target Run Output
                      </span>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="font-headline text-headline-md text-brand-ink tabular-nums">
                          {activeBatch.targetUnits} pcs
                        </span>
                        <span className="text-mono-sm text-brand-forest font-mono tabular-nums">
                          ~{Math.round((activeBatch.targetUnits * activeBatch.yieldPercent) / 100)}{' '}
                          good units
                        </span>
                      </div>
                    </div>

                    <div className="bg-brand-surface border-brand-border flex items-center justify-between gap-3 rounded-md border p-4">
                      <div>
                        <span className="font-label text-label-sm text-brand-ink-muted">
                          Recorded Yield Rate
                        </span>
                        <p className="font-headline text-headline-md text-success mt-0.5 tabular-nums">
                          {activeBatch.yieldPercent}%
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Decrease recorded yield"
                          onClick={() => adjustBatchYield(activeBatch.id, -0.5)}
                          className="border-brand-border hover:bg-brand-surface-sage flex h-9 w-9 items-center justify-center rounded-xs border"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Increase recorded yield"
                          onClick={() => adjustBatchYield(activeBatch.id, 0.5)}
                          className="border-brand-border hover:bg-brand-surface-sage flex h-9 w-9 items-center justify-center rounded-xs border"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* BOM Raw Ingredient Drawdown Checklist */}
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label text-label-md text-brand-ink font-semibold">
                        BOM Ingredient Deduction (Central Hub ERP)
                      </span>
                      <button
                        type="button"
                        onClick={() => deductAllIngredients(activeBatch.id)}
                        className="text-brand-forest font-label text-label-sm min-h-[36px] whitespace-nowrap hover:underline"
                      >
                        Deduct all raw ingredients
                      </button>
                    </div>

                    <div className="bg-brand-surface border-brand-border divide-brand-border divide-y rounded-md border">
                      {activeBatch.ingredients.map((ing, idx) => {
                        const ingInputId = `bom-${activeBatch.id}-${idx}`;
                        return (
                          <div
                            key={ing.name}
                            className="hover:bg-brand-surface-sage/50 flex min-h-[50px] items-center justify-between gap-3 px-4 py-2.5 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <input
                                id={ingInputId}
                                type="checkbox"
                                checked={ing.deducted}
                                onChange={() => toggleIngredientDeducted(activeBatch.id, ing.name)}
                                className="text-brand-forest h-4 w-4 cursor-pointer rounded focus:ring-0"
                              />
                              <label
                                htmlFor={ingInputId}
                                className={`font-body text-body-sm cursor-pointer ${
                                  ing.deducted ? 'text-brand-ink' : 'text-brand-ink-muted'
                                }`}
                              >
                                {ing.name}
                              </label>
                            </div>
                            <div className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
                              <span className="text-mono-sm text-brand-ink font-medium">
                                {ing.qtyRequired}
                              </span>
                              <span
                                className={`text-[11px] ${
                                  ing.deducted ? 'text-success' : 'text-brand-ink-muted'
                                }`}
                              >
                                {ing.deducted ? 'Deducted' : 'Pending'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* QC Gate Checkpoints & Approval */}
                  <div className="border-brand-border flex flex-col gap-4 border-t pt-4">
                    <div className="flex flex-wrap gap-3">
                      {[
                        {id: 'weight', label: 'Weight & Portion Spec'},
                        {id: 'temp', label: 'Core Temp / Moisture Spec'},
                        {id: 'seal', label: 'Seal & Lot Stamp'},
                      ].map((check) => (
                        <button
                          key={check.id}
                          type="button"
                          onClick={() => {
                            setQcChecks((prev) => {
                              const next = !prev[check.id];
                              trackEvent('production_qc_check_toggled', {
                                check: check.id,
                                checked: next,
                              });
                              return {...prev, [check.id]: next};
                            });
                          }}
                          className={`font-label text-label-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border px-3 py-1.5 transition-colors ${
                            qcChecks[check.id]
                              ? 'bg-brand-surface border-brand-forest text-brand-forest font-semibold'
                              : 'bg-brand-surface border-brand-border text-brand-ink-muted'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{check.label}</span>
                        </button>
                      ))}
                    </div>

                    {activeBatch.status === 'Passed' ? (
                      <div className="bg-success-container text-on-success-container font-label text-label-md flex min-h-[48px] items-center justify-between gap-3 rounded-sm px-4 py-3">
                        <span className="inline-flex items-center gap-2">
                          <PackageCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Batch QC Approved · Released to ERP Inventory</span>
                        </span>
                        <Link
                          to="/erp"
                          onClick={() =>
                            trackNavigationClick({
                              label: 'Dispatch Branch Transfer',
                              destination: '/erp',
                              area: 'section',
                            })
                          }
                          className="font-mono text-xs whitespace-nowrap underline"
                        >
                          Transfer Stock →
                        </Link>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => passBatchQc(activeBatch.id)}
                        className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm px-5 py-3 transition-colors"
                      >
                        <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                        <span>Approve Batch QC &amp; Release to Finished Goods</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 02: Margin-Protection Architecture */}
      {!hidden.pillars && (
        <section className="bg-brand-surface-sage border-brand-border border-y px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                {productionPage.pillarsEyebrow}
              </span>
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                {productionPage.pillarsHeadline}
              </h2>
            </div>

            <div className="bg-brand-surface border-brand-border divide-brand-border grid grid-cols-1 divide-y overflow-hidden rounded-lg border md:grid-cols-3 md:divide-x md:divide-y-0">
              {productionPage.pillars.map((pillar, idx) => (
                <div key={pillar.id} className="flex flex-col justify-between gap-5 p-6">
                  <div className="flex flex-col gap-2.5">
                    <span className="text-brand-ink-muted font-mono text-xs font-medium tabular-nums">
                      {pillar.code ?? String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-headline text-headline-sm text-brand-ink">
                      {pillar.title}
                    </h3>
                    <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                  <span className="text-brand-forest border-brand-border/70 border-t pt-3 font-mono text-xs font-semibold tabular-nums">
                    {pillar.metricValue ?? pillar.metricLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 03: Attributable Proof & Trial CTA */}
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
                    {productionPage.quoteText}
                  </blockquote>
                </div>
                <div className="border-brand-border flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                  <div>
                    <p className="font-title text-title-md text-brand-ink">
                      {productionPage.quoteAuthor}
                    </p>
                    <p className="font-body text-body-sm text-brand-ink-muted">
                      {productionPage.quoteRole}
                    </p>
                  </div>
                  <Link
                    to="/pos"
                    onClick={() =>
                      trackNavigationClick({
                        label: 'Test POS Counter Flow',
                        destination: '/pos',
                        area: 'section',
                      })
                    }
                    className="text-brand-forest font-label text-label-md inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap hover:underline"
                  >
                    <span>See finished goods in Scace POS</span>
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
                    {productionPage.ctaEyebrow}
                  </span>
                  <h2 className="font-headline text-headline-md text-brand-on-dark text-balance">
                    {productionPage.ctaHeadline}
                  </h2>
                  <p className="font-body text-body-sm text-brand-on-dark-muted text-pretty">
                    {productionPage.ctaDescription}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <SmartLink
                    href={productionPage.ctaPrimaryTo}
                    onClick={() => {
                      trackEvent('cta_clicked', {
                        source: 'production_bottom_card',
                        label: productionPage.ctaPrimaryLabel,
                      });
                      trackNavigationClick({
                        label: productionPage.ctaPrimaryLabel,
                        destination: productionPage.ctaPrimaryTo,
                        area: 'cta_banner',
                      });
                    }}
                    className="bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm px-5 py-3 font-semibold whitespace-nowrap transition-colors"
                  >
                    {productionPage.ctaPrimaryLabel}
                  </SmartLink>
                  <SmartLink
                    href={productionPage.ctaSecondaryTo}
                    onClick={() => {
                      trackEvent('cta_clicked', {
                        source: 'production_bottom_card',
                        label: productionPage.ctaSecondaryLabel,
                      });
                      trackNavigationClick({
                        label: productionPage.ctaSecondaryLabel,
                        destination: productionPage.ctaSecondaryTo,
                        area: 'cta_banner',
                      });
                    }}
                    className="bg-brand-forest-surface text-brand-on-dark hover:bg-brand-forest font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-5 py-2.5 whitespace-nowrap transition-colors"
                  >
                    {productionPage.ctaSecondaryLabel}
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
