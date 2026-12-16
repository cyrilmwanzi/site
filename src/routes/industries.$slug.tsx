import {createFileRoute, Link} from '@tanstack/react-router';
import {ArrowLeft, ArrowRight, CheckCircle2, Clock, Layers, Quote, ShieldAlert} from 'lucide-react';
import {motion} from 'motion/react';
import {useState} from 'react';
import {RevealBlock, SCACE_EASE} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, mergeRouteSeo} from '@/lib/seo';
import {SEED_SITE_SETTINGS} from '@/sanity/seed';
import {getIndustryPageFn} from '@/server/cms.functions';

export const Route = createFileRoute('/industries/$slug')({
  loader: ({params}) => getIndustryPageFn({data: {slug: params.slug}}),
  head: ({loaderData, params}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    const industry = loaderData?.industry;
    const fallbackTitle = industry
      ? `${industry.name} — Scace Industry Playbook`
      : 'Industry Playbook — Scace';
    const fallbackDescription =
      industry?.summary ||
      'See how Scace unifies inventory, M-Pesa POS checkout, production BOMs, and Android shifts for your industry.';

    return mergeRouteSeo({
      sanitySeo: industry?.seo,
      settings,
      fallbackTitle,
      fallbackDescription,
      path: `/industries/${params.slug}`,
      coverImage: industry?.coverMedia?.sanityImage ?? null,
      keywords: industry?.seo?.focusKeywords,
      jsonLd: industry
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: `Scace for ${industry.name}`,
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'Web, Android',
              description: fallbackDescription,
              offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'KES',
                lowPrice: '6500',
                highPrice: '45000',
              },
            },
            buildBreadcrumbJsonLd(
              [
                {name: 'Home', path: '/'},
                {name: 'Industries', path: '/industries'},
                {name: industry.name, path: `/industries/${industry.slug}`},
              ],
              settings.siteUrl,
            ),
          ]
        : undefined,
    });
  },
  component: IndustryDetailPage,
});

function IndustryDetailPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const industry = loaderData?.industry ?? null;
  const otherIndustries = Array.isArray(loaderData?.otherIndustries)
    ? loaderData.otherIndustries
    : [];

  const [activeStageIdx, setActiveStageIdx] = useState(0);

  if (!industry) {
    return (
      <SiteLayout settings={settings}>
        <section className="bg-brand-surface-sage hero-grid flex flex-1 items-center justify-center px-4 py-16 sm:px-8">
          <div className="bg-brand-surface border-brand-border flex w-full max-w-lg flex-col items-center gap-4 rounded-lg border p-8 text-center">
            <span className="text-mono-sm text-brand-forest font-mono uppercase">
              INDUSTRY GUIDE NOT FOUND
            </span>
            <h1 className="font-headline text-headline-md text-brand-ink">
              We couldn&apos;t find that industry playbook
            </h1>
            <p className="font-body text-body-sm text-brand-ink-muted">
              Browse all supported industry blueprints or book a tailored walkthrough for your exact
              operational model.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/industries"
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 rounded-sm px-5 py-2.5"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All Industries</span>
              </Link>
              <Link
                to="/demo"
                className="border-brand-border bg-brand-surface text-brand-ink font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm border px-5 py-2.5"
              >
                Book Live Demo
              </Link>
            </div>
          </div>
        </section>
      </SiteLayout>
    );
  }

  const stages = Array.isArray(industry.dailyWorkflow) ? industry.dailyWorkflow : [];
  const safeStageIdx = Math.min(activeStageIdx, Math.max(stages.length - 1, 0));
  const activeStage = stages[safeStageIdx];

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Industry Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <RevealBlock immediate className="flex flex-col gap-5 lg:col-span-7">
            <div className="text-mono-sm text-brand-ink-muted flex flex-wrap items-center gap-2 font-mono">
              <Link to="/industries" className="text-brand-forest font-semibold hover:underline">
                Industries
              </Link>
              <span>/</span>
              <span>{industry.name}</span>
            </div>

            <span className="font-label text-label-sm text-brand-forest font-semibold tracking-wide uppercase">
              {industry.tagline}
            </span>

            <h1 className="font-headline text-headline-lg sm:text-display-lg text-brand-ink text-balance">
              {industry.headline}
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[58ch] leading-relaxed text-pretty">
              {industry.summary}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                to="/demo"
                onClick={() =>
                  trackNavigationClick({
                    label: `Book ${industry.name} Demo`,
                    destination: '/demo',
                    area: 'hero',
                  })
                }
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-colors"
              >
                <span>Walk Through This Setup</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="https://auth.scace.io/sign-up"
                onClick={() =>
                  trackNavigationClick({
                    label: 'Start 14-Day Trial',
                    destination: 'https://auth.scace.io/sign-up',
                    area: 'hero',
                  })
                }
                className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg inline-flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-colors"
              >
                Start 14-Day Free Trial
              </a>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.05} immediate className="lg:col-span-5">
            <div className="border-brand-border bg-brand-forest-deep overflow-hidden rounded-lg border shadow-sm">
              <div className="relative h-56 sm:h-64">
                <OptimizedImage
                  media={industry.coverMedia}
                  width={840}
                  height={480}
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="h-full w-full object-cover"
                  fallbackClassName="h-56 sm:h-64 w-full text-headline-lg"
                />
                <div
                  aria-hidden="true"
                  className="from-brand-forest-deep via-brand-forest-deep/35 absolute inset-0 bg-gradient-to-t to-transparent"
                />
              </div>

              <div className="divide-brand-border-dark grid grid-cols-3 divide-x p-5">
                {industry.heroMetrics.map((metric) => (
                  <div key={metric.label} className="px-2 first:pl-0 last:pr-0">
                    <p className="font-headline text-headline-sm text-brand-lime tabular-nums">
                      {metric.value}
                    </p>
                    <p className="font-body mt-0.5 text-[11px] leading-snug text-white/80">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Operational Friction vs. How Scace Fits */}
      <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
              WHERE MARGINS LEAK — AND HOW SCACE CLOSES THEM
            </span>
            <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink">
              Built for {industry.name.toLowerCase()} friction points
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {industry.painSolutions.map((item) => (
              <div
                key={item.challenge}
                className="bg-brand-surface-sage border-brand-border flex flex-col justify-between gap-5 rounded-lg border p-6"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert
                      className="text-brand-ink-muted mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="text-brand-ink-muted font-mono text-[11px] uppercase">
                        Common Friction
                      </span>
                      <p className="font-title text-title-md text-brand-ink mt-0.5">
                        {item.challenge}
                      </p>
                    </div>
                  </div>

                  <div className="border-brand-border border-t pt-4">
                    <span className="text-brand-forest font-mono text-[11px] font-semibold uppercase">
                      How Scace Fits
                    </span>
                    <p className="font-body text-body-sm text-brand-ink-muted mt-1 leading-relaxed">
                      {item.howScaceFits}
                    </p>
                  </div>
                </div>

                <div className="bg-brand-surface border-brand-border flex items-center gap-2 rounded-sm border px-3.5 py-2.5">
                  <CheckCircle2 className="text-success h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="text-brand-ink font-mono text-xs font-semibold tabular-nums">
                    {item.impactMetric}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Day-in-the-Life Shift Timeline */}
      {stages.length > 0 && (
        <section className="bg-brand-surface-sage border-brand-border border-y px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-brand-forest inline-flex items-center gap-1.5 font-semibold uppercase">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>FULL SHIFT RUNBOOK</span>
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink">
                  A day running {industry.name} on Scace
                </h2>
              </div>
              <span className="text-mono-sm text-brand-ink-muted font-mono">
                Select any shift stage to inspect
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Stage Selector List */}
              <div
                role="tablist"
                aria-label="Daily operational shift stages"
                className="flex flex-col gap-2.5 lg:col-span-5"
              >
                {stages.map((stage, idx) => {
                  const active = idx === safeStageIdx;
                  return (
                    <button
                      key={stage.stageTitle}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`${stage.timeWindow}: ${stage.stageTitle}`}
                      onClick={() => {
                        setActiveStageIdx(idx);
                        trackEvent('industry_workflow_step_selected', {
                          industry: industry.slug,
                          stageIndex: idx + 1,
                          stageTitle: stage.stageTitle,
                        });
                      }}
                      className={`relative flex min-h-[64px] w-full flex-col gap-1 rounded-md border p-4 text-left transition-colors ${
                        active
                          ? 'bg-brand-forest text-brand-surface border-brand-forest'
                          : 'bg-brand-surface border-brand-border text-brand-ink hover:border-brand-forest/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            active ? 'text-brand-lime font-semibold' : 'text-brand-forest'
                          }`}
                        >
                          {stage.timeWindow}
                        </span>
                        <span
                          className={`font-mono text-[11px] ${
                            active ? 'text-white/80' : 'text-brand-ink-muted'
                          }`}
                        >
                          Step 0{idx + 1}
                        </span>
                      </div>
                      <span className="font-title text-title-md">{stage.stageTitle}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Stage Detail Panel */}
              {activeStage && (
                <div className="lg:col-span-7">
                  <motion.div
                    key={activeStage.stageTitle}
                    initial={{opacity: 0.75, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.18, ease: SCACE_EASE}}
                    className="bg-brand-surface border-brand-border flex h-full flex-col justify-between gap-6 rounded-lg border p-6 sm:p-8"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-brand-forest font-mono text-xs font-semibold tabular-nums">
                          {activeStage.timeWindow}
                        </span>
                        <span className="bg-brand-surface-sage border-brand-border text-brand-ink rounded-xs border px-2.5 py-1 font-mono text-xs">
                          {activeStage.scaceModule}
                        </span>
                      </div>

                      <h3 className="font-headline text-headline-md text-brand-ink">
                        {activeStage.stageTitle}
                      </h3>

                      <p className="font-body text-body-md text-brand-ink-muted leading-relaxed text-pretty">
                        {activeStage.operationalAction}
                      </p>
                    </div>

                    <div className="bg-brand-forest-deep text-brand-on-dark flex flex-col gap-1.5 rounded-md p-5">
                      <span className="text-brand-lime font-mono text-xs font-semibold uppercase">
                        MEASURED SHIFT OUTCOME
                      </span>
                      <p className="font-title text-title-md text-white">{activeStage.outcome}</p>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Recommended Stack & Customer Evidence */}
      <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="bg-brand-surface-sage border-brand-border flex flex-col justify-between gap-6 rounded-lg border p-6 sm:p-8 lg:col-span-6">
            <div className="flex flex-col gap-4">
              <div className="font-label text-label-sm text-brand-forest inline-flex items-center gap-1.5 font-semibold uppercase">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>RECOMMENDED SCACE STACK</span>
              </div>
              <h2 className="font-headline text-headline-md text-brand-ink">
                Options deployed for {industry.name}
              </h2>
              <p className="font-body text-body-sm text-brand-ink-muted">
                Every setup starts with Scace&apos;s built-in Core Inventory &amp; Ksh Ledger,
                paired with the specialized modules below:
              </p>
              <ul className="flex flex-col gap-2.5 pt-1">
                {industry.recommendedModules.map((mod) => (
                  <li
                    key={mod}
                    className="bg-brand-surface border-brand-border font-body text-body-sm text-brand-ink flex items-center gap-2.5 rounded-sm border px-3.5 py-2.5"
                  >
                    <CheckCircle2
                      className="text-brand-forest h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/solutions"
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 py-2.5 whitespace-nowrap"
              >
                <span>Explore All 6 Options</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/pricing"
                className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-muted font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm border px-5 py-2.5 whitespace-nowrap"
              >
                View Ksh Plans
              </Link>
            </div>
          </div>

          {/* Quote & Other Industries Switcher */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="bg-brand-forest-deep text-brand-on-dark flex flex-1 flex-col justify-between gap-5 rounded-lg p-6 sm:p-8">
              <Quote className="text-brand-lime h-7 w-7" aria-hidden="true" />
              <blockquote className="font-headline text-headline-sm leading-snug text-pretty text-white">
                {industry.testimonialQuote}
              </blockquote>
              <div className="border-brand-border-dark border-t pt-4">
                <p className="font-title text-title-md text-white">{industry.testimonialAuthor}</p>
                <p className="font-body text-body-sm text-brand-on-dark-muted">
                  {industry.testimonialRole}
                </p>
              </div>
            </div>

            {otherIndustries.length > 0 && (
              <div className="bg-brand-surface-sage border-brand-border flex flex-col gap-3 rounded-lg border p-6">
                <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
                  EXPLORE OTHER VERTICALS
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {otherIndustries.map((other) => (
                    <Link
                      key={other.id}
                      to="/industries/$slug"
                      params={{slug: other.slug}}
                      className="bg-brand-surface border-brand-border hover:border-brand-forest font-label text-label-sm text-brand-ink flex min-h-[44px] items-center justify-between gap-1.5 rounded-sm border px-3 py-2 transition-colors"
                    >
                      <span className="truncate">{other.name}</span>
                      <ArrowRight className="text-brand-forest h-3.5 w-3.5 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
