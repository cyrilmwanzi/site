import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Maximize2,
  Monitor,
  Quote,
  RotateCcw,
  ShieldCheck,
  Tablet,
} from 'lucide-react';
import {useRef, useState} from 'react';
import {PosReleaseCard} from '@/components/AppDownloads';
import {RevealBlock} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick, useTrackSectionView} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import {SEED_POS_PAGE, SEED_SITE_SETTINGS} from '@/sanity/seed';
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

type DemoViewport = 'fullscreen' | 'desktop' | 'tablet';
type DemoScenario = 'retail_items' | 'empty';

function PosRegisterPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const posPage = loaderData?.posPage ?? SEED_POS_PAGE;
  const hidden = posPage.hiddenSections ?? {};
  const releases = loaderData?.releases ?? FALLBACK_APP_RELEASES;

  const sandboxRef = useRef<HTMLElement | null>(null);
  const proofRef = useRef<HTMLElement | null>(null);
  useTrackSectionView(sandboxRef, 'pos_interactive_terminal', 'POS Interactive Counter Sandbox');
  useTrackSectionView(proofRef, 'pos_conversion_proof', 'POS Value Proof & Trial CTA');

  const [demoScenario, setDemoScenario] = useState<DemoScenario>('retail_items');
  const [demoViewport, setDemoViewport] = useState<DemoViewport>('fullscreen');
  const [frameKey, setFrameKey] = useState(0);
  const [frameLoaded, setFrameLoaded] = useState(false);

  const demoSrc =
    demoScenario === 'empty'
      ? '/pos-demo/index.html?demo=true&embedded=true&scenario=empty'
      : '/pos-demo/index.html?demo=true&embedded=true';
  const standaloneHref =
    demoScenario === 'empty'
      ? '/pos-demo/index.html?demo=true&scenario=empty'
      : '/pos-demo/index.html?demo=true';

  const handleScenarioChange = (scenario: DemoScenario) => {
    if (scenario === demoScenario) return;
    setFrameLoaded(false);
    setDemoScenario(scenario);
    trackEvent('pos_demo_scenario_selected', {scenario});
  };

  const handleViewportChange = (viewport: DemoViewport) => {
    setDemoViewport(viewport);
    trackEvent('pos_demo_viewport_selected', {viewport});
  };

  const handleResetDemo = () => {
    setFrameLoaded(false);
    setFrameKey((prev) => prev + 1);
    trackEvent('pos_demo_reset', {scenario: demoScenario});
  };

  const frameWrapperClass =
    demoViewport === 'fullscreen'
      ? 'w-full'
      : demoViewport === 'desktop'
        ? 'mx-auto w-full max-w-[1280px] rounded-md border border-brand-border shadow-md overflow-hidden'
        : 'mx-auto w-full max-w-[900px] rounded-md border border-brand-border shadow-md overflow-hidden';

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

      {/* Live Embedded Scace POS Interactive Demo */}
      {!hidden.sandbox && (
        <section
          id="pos-sandbox"
          ref={sandboxRef}
          className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto flex max-w-[1360px] flex-col gap-5 sm:gap-6">
            <div className="border-brand-border flex flex-col justify-between gap-4 border-b pb-5 lg:flex-row lg:items-end">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide">
                  {posPage.sandboxEyebrow}
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                  {posPage.sandboxHeadline}
                </h2>
                <p className="font-body text-body-sm text-brand-ink-muted max-w-[66ch]">
                  Clickable offline register — try Cash, Split Tender, M-Pesa STK simulation,
                  Z-Reports &amp; promo code{' '}
                  <span className="text-brand-ink font-mono font-semibold">DEMO10</span>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <fieldset
                  aria-label="POS demo scenario"
                  className="bg-brand-surface-sage border-brand-border inline-flex min-w-0 items-center rounded-sm border p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={demoScenario === 'retail_items'}
                    onClick={() => handleScenarioChange('retail_items')}
                    className={`font-label text-label-sm min-h-[34px] rounded-xs px-3 py-1 whitespace-nowrap transition-colors ${
                      demoScenario === 'retail_items'
                        ? 'bg-brand-surface text-brand-forest border-brand-border border font-semibold shadow-xs'
                        : 'text-brand-ink-muted hover:text-brand-ink'
                    }`}
                  >
                    Preloaded Cart
                  </button>
                  <button
                    type="button"
                    aria-pressed={demoScenario === 'empty'}
                    onClick={() => handleScenarioChange('empty')}
                    className={`font-label text-label-sm min-h-[34px] rounded-xs px-3 py-1 whitespace-nowrap transition-colors ${
                      demoScenario === 'empty'
                        ? 'bg-brand-surface text-brand-forest border-brand-border border font-semibold shadow-xs'
                        : 'text-brand-ink-muted hover:text-brand-ink'
                    }`}
                  >
                    Empty Cart
                  </button>
                </fieldset>

                <fieldset
                  aria-label="POS demo viewport"
                  className="bg-brand-surface-sage border-brand-border hidden min-w-0 items-center rounded-sm border p-0.5 md:inline-flex"
                >
                  <button
                    type="button"
                    title="Full width"
                    aria-label="Full width view"
                    aria-pressed={demoViewport === 'fullscreen'}
                    onClick={() => handleViewportChange('fullscreen')}
                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-xs transition-colors ${
                      demoViewport === 'fullscreen'
                        ? 'bg-brand-surface text-brand-forest border-brand-border border shadow-xs'
                        : 'text-brand-ink-muted hover:text-brand-ink'
                    }`}
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    title="Desktop frame (1280px)"
                    aria-label="Desktop frame view"
                    aria-pressed={demoViewport === 'desktop'}
                    onClick={() => handleViewportChange('desktop')}
                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-xs transition-colors ${
                      demoViewport === 'desktop'
                        ? 'bg-brand-surface text-brand-forest border-brand-border border shadow-xs'
                        : 'text-brand-ink-muted hover:text-brand-ink'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    title="Tablet frame (900px)"
                    aria-label="Tablet frame view"
                    aria-pressed={demoViewport === 'tablet'}
                    onClick={() => handleViewportChange('tablet')}
                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-xs transition-colors ${
                      demoViewport === 'tablet'
                        ? 'bg-brand-surface text-brand-forest border-brand-border border shadow-xs'
                        : 'text-brand-ink-muted hover:text-brand-ink'
                    }`}
                  >
                    <Tablet className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </fieldset>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-sage font-label text-label-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border px-3 py-1.5 whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>

                <a
                  href={standaloneHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackEvent('pos_demo_opened_standalone', {scenario: demoScenario})}
                  className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-sm inline-flex min-h-[38px] items-center gap-1.5 rounded-sm px-3.5 py-1.5 whitespace-nowrap transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Standalone</span>
                </a>
              </div>
            </div>

            <div className="bg-brand-surface-sage border-brand-border overflow-hidden rounded-lg border p-0 sm:p-2 md:p-3">
              <div className={frameWrapperClass}>
                <div className="bg-brand-surface relative h-[680px] w-full overflow-hidden rounded-sm sm:h-[760px]">
                  {!frameLoaded && (
                    <div
                      aria-hidden="true"
                      className="bg-brand-surface-sage text-brand-ink-muted font-body text-body-sm absolute inset-0 z-10 flex items-center justify-center"
                    >
                      Loading live Scace POS terminal...
                    </div>
                  )}
                  <iframe
                    key={`${demoScenario}-${frameKey}`}
                    src={demoSrc}
                    title="Scace POS Interactive Demo"
                    onLoad={() => setFrameLoaded(true)}
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
                    className="h-full w-full border-0 bg-white"
                    allow="clipboard-write"
                  />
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
