import {createFileRoute, Link} from '@tanstack/react-router';
import {ArrowLeftRight, Building2, CheckCircle2, PackageCheck, Plus} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useMemo, useState} from 'react';
import {SCACE_EASE} from '@/components/MotionPrimitives';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, mergeRouteSeo} from '@/lib/seo';
import type {StockTransferItem} from '@/lib/types';
import {SEED_ERP_PAGE, SEED_SITE_SETTINGS, SEED_SUITE_DATA} from '@/sanity/seed';
import {getSuiteDataFn} from '@/server/cms.functions';

export const Route = createFileRoute('/erp')({
  loader: () => getSuiteDataFn({data: {routePath: '/erp'}}),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo ?? loaderData?.erpPage?.seo,
      settings,
      fallbackTitle: 'Core Operations Ledger — Multi-Branch Stock & Transfers | Scace',
      fallbackDescription:
        'Live multi-branch inventory valuation, inter-branch stock transfer approvals, and purchase order tracking in Ksh.',
      path: '/erp',
      jsonLd: buildBreadcrumbJsonLd(
        [
          {name: 'Home', path: '/'},
          {name: 'Core Operations Ledger', path: '/erp'},
        ],
        settings.siteUrl,
      ),
    });
  },
  component: ErpDashboardPage,
});

function formatKsh(value: number): string {
  return `Ksh ${value.toLocaleString('en-KE')}`;
}

function ErpDashboardPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const page = loaderData?.erpPage ?? SEED_ERP_PAGE;
  const branches = Array.isArray(loaderData?.suite?.branches)
    ? loaderData.suite.branches
    : SEED_SUITE_DATA.branches;
  const initialTransfers = Array.isArray(loaderData?.suite?.transfers)
    ? loaderData.suite.transfers
    : SEED_SUITE_DATA.transfers;

  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [transfers, setTransfers] = useState<StockTransferItem[]>(initialTransfers);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSkuSummary, setNewSkuSummary] = useState('');
  const [newDestination, setNewDestination] = useState(branches[1]?.name ?? 'Westlands Retail');

  const visibleBranches = useMemo(
    () =>
      selectedBranchId === 'all' ? branches : branches.filter((b) => b.id === selectedBranchId),
    [branches, selectedBranchId],
  );

  const totals = useMemo(() => {
    return visibleBranches.reduce(
      (acc, branch) => {
        acc.valuation += branch.valuationKsh;
        acc.skus += branch.activeSkus;
        acc.openPOs += branch.openPOs;
        return acc;
      },
      {valuation: 0, skus: 0, openPOs: 0},
    );
  }, [visibleBranches]);

  const handleApproveTransfer = (id: string) => {
    trackEvent('erp_transfer_approved', {transferId: id});
    setTransfers((prev) => prev.map((tr) => (tr.id === id ? {...tr, status: 'Approved'} : tr)));
  };

  const handleCreateTransfer = () => {
    if (newSkuSummary.trim().length < 3) {
      return;
    }
    const created: StockTransferItem = {
      id: `tr-${Date.now()}`,
      reference: `TRF-2026-${Math.floor(420 + Math.random() * 50)}`,
      fromBranch: 'Central Hub · Nairobi',
      toBranch: newDestination,
      skuSummary: newSkuSummary.trim(),
      quantity: 12,
      valueKsh: 84000,
      status: 'Pending Receipt',
    };
    trackEvent('erp_transfer_dispatched', {
      destination: newDestination,
      reference: created.reference,
    });
    setTransfers((prev) => [created, ...prev]);
    setNewSkuSummary('');
    setShowCreateForm(false);
  };

  return (
    <SiteLayout settings={settings} mainClassName="flex-1 bg-brand-surface-sage">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-8 px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
        {/* Top Bar Breadcrumb & Controls */}
        <div className="border-brand-border flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-center">
          <div className="flex flex-col gap-1">
            <div className="text-mono-sm text-brand-ink-muted flex items-center gap-2 font-mono">
              <Link to="/solutions" className="hover:text-brand-forest">
                Solutions
              </Link>
              <span>/</span>
              <span className="text-brand-forest">{page.eyebrow}</span>
            </div>
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink">
              {page.headline}
            </h1>
            {page.description && (
              <p className="font-body text-body-sm text-brand-ink-muted max-w-[68ch]">
                {page.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by branch"
              value={selectedBranchId}
              onChange={(e) => {
                setSelectedBranchId(e.target.value);
                trackEvent('erp_branch_filtered', {branchId: e.target.value});
              }}
              className="border-brand-border bg-brand-surface font-label text-label-md text-brand-ink focus:border-brand-forest rounded-sm border px-3.5 py-2 focus:ring-0"
            >
              <option value="all">All Branches ({branches.length})</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                const next = !showCreateForm;
                setShowCreateForm(next);
                trackEvent('erp_transfer_drawer_toggled', {open: next});
              }}
              className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex items-center gap-1.5 rounded-sm px-4 py-2 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Stock Transfer</span>
            </button>
          </div>
        </div>

        {/* Optional Create Transfer Drawer */}
        <AnimatePresence initial={false}>
          {showCreateForm && (
            <motion.div
              key="erp-transfer-drawer"
              initial={{opacity: 0, height: 0}}
              animate={{opacity: 1, height: 'auto'}}
              exit={{opacity: 0, height: 0}}
              transition={{duration: 0.22, ease: SCACE_EASE}}
              className="overflow-hidden"
            >
              <div className="bg-brand-surface border-brand-border flex flex-col items-stretch gap-4 rounded-lg border p-5 sm:flex-row sm:items-end">
                <div className="flex flex-1 flex-col gap-1.5">
                  <label htmlFor="trSku" className="font-label text-label-sm text-brand-ink">
                    Manifest Summary (from Central Hub · Nairobi)
                  </label>
                  <input
                    id="trSku"
                    type="text"
                    value={newSkuSummary}
                    onChange={(e) => setNewSkuSummary(e.target.value)}
                    placeholder="e.g. Baker Flour 50kg (x10), Yeast 500g (x20)"
                    className="border-brand-border bg-brand-surface font-body text-body-sm text-brand-ink focus:border-brand-forest w-full rounded-sm border px-3 py-2 focus:ring-0"
                  />
                </div>
                <div className="flex w-full flex-col gap-1.5 sm:w-56">
                  <label htmlFor="trDest" className="font-label text-label-sm text-brand-ink">
                    Destination Branch
                  </label>
                  <select
                    id="trDest"
                    value={newDestination}
                    onChange={(e) => setNewDestination(e.target.value)}
                    className="border-brand-border bg-brand-surface font-body text-body-sm text-brand-ink focus:border-brand-forest w-full rounded-sm border px-3 py-2 focus:ring-0"
                  >
                    {branches
                      .filter((b) => b.id !== 'nbo-central')
                      .map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleCreateTransfer}
                  className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md rounded-sm px-4 py-2 whitespace-nowrap transition-transform duration-150 active:scale-[0.98]"
                >
                  Dispatch Transfer
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="bg-brand-surface border-brand-border flex flex-col gap-1 rounded-lg border p-5">
            <span className="font-label text-label-sm text-brand-ink-muted uppercase">
              STOCK VALUATION
            </span>
            <span className="font-headline text-headline-md text-brand-ink tabular-nums">
              {formatKsh(totals.valuation)}
            </span>
            <span className="text-mono-sm text-success font-mono">
              {visibleBranches.length} active location(s)
            </span>
          </div>

          <div className="bg-brand-surface border-brand-border flex flex-col gap-1 rounded-lg border p-5">
            <span className="font-label text-label-sm text-brand-ink-muted uppercase">
              ACTIVE SKUS
            </span>
            <span className="font-headline text-headline-md text-brand-ink tabular-nums">
              {totals.skus.toLocaleString('en-KE')}
            </span>
            <span className="text-mono-sm text-brand-ink-muted font-mono">
              Real-time ledger synced
            </span>
          </div>

          <div className="bg-brand-surface border-brand-border flex flex-col gap-1 rounded-lg border p-5">
            <span className="font-label text-label-sm text-brand-ink-muted uppercase">
              OPEN PURCHASE ORDERS
            </span>
            <span className="font-headline text-headline-md text-brand-ink tabular-nums">
              {totals.openPOs}
            </span>
            <span className="text-mono-sm text-brand-ink-muted font-mono">
              {transfers.filter((t) => t.status === 'Pending Receipt').length} transfers pending QC
            </span>
          </div>
        </div>

        {/* Branch Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {visibleBranches.map((branch) => (
            <div
              key={branch.id}
              className="bg-brand-surface border-brand-border flex flex-col justify-between gap-4 rounded-lg border p-5"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Building2 className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                  <span
                    className={`font-label text-label-sm rounded px-2 py-0.5 whitespace-nowrap ${
                      branch.status === 'Nominal'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {branch.status}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-brand-ink">{branch.name}</h2>
                <p className="font-body text-body-sm text-brand-ink-muted">{branch.city}</p>
              </div>
              <div className="border-brand-border text-mono-sm flex items-center justify-between border-t pt-3 font-mono tabular-nums">
                <span className="text-brand-ink font-semibold">
                  {formatKsh(branch.valuationKsh)}
                </span>
                <span className="text-brand-ink-muted">{branch.activeSkus} SKUs</span>
              </div>
            </div>
          ))}
        </div>

        {/* Inter-Branch Transfers Table */}
        <div className="bg-brand-surface border-brand-border overflow-hidden rounded-lg border">
          <div className="border-brand-border flex items-center justify-between gap-3 border-b px-6 py-4">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="text-brand-forest h-4 w-4" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-brand-ink">
                {page.transfersHeading}
              </h2>
            </div>
            {page.openPosCtaLabel && page.openPosCtaTo && (
              <SmartLink
                href={page.openPosCtaTo}
                onClick={() =>
                  trackNavigationClick({
                    label: page.openPosCtaLabel,
                    destination: page.openPosCtaTo,
                    area: 'section',
                  })
                }
                className="font-label text-label-md text-brand-forest whitespace-nowrap hover:underline"
              >
                {page.openPosCtaLabel}
              </SmartLink>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-brand-border bg-brand-surface-sage border-b">
                  <th className="font-label text-label-sm text-brand-ink-muted px-6 py-3 uppercase">
                    Reference
                  </th>
                  <th className="font-label text-label-sm text-brand-ink-muted px-4 py-3 uppercase">
                    Route
                  </th>
                  <th className="font-label text-label-sm text-brand-ink-muted px-4 py-3 uppercase">
                    Manifest
                  </th>
                  <th className="font-label text-label-sm text-brand-ink-muted px-4 py-3 text-right uppercase">
                    Value
                  </th>
                  <th className="font-label text-label-sm text-brand-ink-muted px-6 py-3 text-right uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-brand-border font-body text-body-sm divide-y">
                {transfers.map((tr) => (
                  <tr key={tr.id} className="hover:bg-brand-surface-sage/50">
                    <td className="text-mono-sm text-brand-ink px-6 py-3.5 font-mono tabular-nums">
                      {tr.reference}
                    </td>
                    <td className="text-brand-ink px-4 py-3.5">
                      {tr.fromBranch} → <span className="font-medium">{tr.toBranch}</span>
                    </td>
                    <td className="text-brand-ink-muted px-4 py-3.5">{tr.skuSummary}</td>
                    <td className="text-mono-sm text-brand-ink px-4 py-3.5 text-right font-mono tabular-nums">
                      {formatKsh(tr.valueKsh)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {tr.status === 'Approved' ? (
                        <span className="bg-success-container text-on-success-container font-label text-label-sm inline-flex items-center gap-1 rounded px-2.5 py-1 whitespace-nowrap">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approved
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApproveTransfer(tr.id)}
                          className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-sm inline-flex items-center gap-1 rounded-sm px-3 py-1.5 whitespace-nowrap"
                        >
                          <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Confirm Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
