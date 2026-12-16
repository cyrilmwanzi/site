import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChefHat,
  Croissant,
  Factory,
  Store,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useState} from 'react';
import {RevealBlock, SCACE_EASE, SCACE_SPRING} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, mergeRouteSeo, SCACE_ORGANIZATION_JSONLD} from '@/lib/seo';
import {SEED_INDUSTRIES, SEED_SITE_SETTINGS} from '@/sanity/seed';
import {getIndustriesPageFn} from '@/server/cms.functions';

export const Route = createFileRoute('/industries/')({
  loader: () => getIndustriesPageFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo,
      settings,
      fallbackTitle: 'Industries — Built for Bakeries, Restaurants & Retail | Scace',
      fallbackDescription:
        'Explore how Scace connects daily workflows for bakeries, restaurants, retail mini-marts, and food manufacturers on one core ledger.',
      path: '/industries',
      keywords: [
        'bakery POS and BOM software',
        'restaurant M-Pesa billing',
        'retail multi-branch inventory',
        'food manufacturing QC',
      ],
      jsonLd: [
        SCACE_ORGANIZATION_JSONLD,
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Industries', path: '/industries'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: IndustriesHubPage,
});

function getIndustryIcon(slug: string) {
  switch (slug) {
    case 'bakery':
      return Croissant;
    case 'restaurant':
      return ChefHat;
    case 'manufacturing':
      return Factory;
    default:
      return Store;
  }
}

function IndustriesHubPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const industries = Array.isArray(loaderData?.industries)
    ? loaderData.industries
    : SEED_INDUSTRIES;

  const [selectedSlug, setSelectedSlug] = useState(industries[0]?.slug ?? 'bakery');
  const activeIndustry = industries.find((item) => item.slug === selectedSlug) ?? industries[0];

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <RevealBlock
          immediate
          className="mx-auto flex max-w-[1200px] flex-col items-start gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="flex max-w-[680px] flex-col gap-4">
            <div className="font-label text-label-sm text-brand-forest inline-flex items-center gap-2 font-semibold uppercase">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SCACE INDUSTRY PLAYBOOKS</span>
            </div>
            <h1 className="font-headline text-headline-lg sm:text-display-lg text-brand-ink text-balance">
              Engineered for the way your{' '}
              <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                industry
              </span>{' '}
              actually runs
            </h1>
            <p className="font-body text-body-md text-brand-ink-muted max-w-[58ch] text-pretty">
              Every vertical battles different stock leakage, rush-hour payment bottlenecks, and
              shift handoff gaps. Select your sector below to inspect shift-by-shift workflows built
              on Scace&apos;s core ledger.
            </p>
          </div>

          <Link
            to="/demo"
            onClick={() =>
              trackNavigationClick({
                label: 'Book Sector Walkthrough',
                destination: '/demo',
                area: 'hero',
              })
            }
            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-colors"
          >
            <span>Book an Industry Walkthrough</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </RevealBlock>
      </section>

      {/* Interactive Industry Fit Spotlight */}
      {activeIndustry && (
        <section className="bg-brand-surface border-brand-border border-b px-4 py-12 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
                  INTERACTIVE WORKFLOW PREVIEW
                </span>
                <h2 className="font-headline text-headline-md text-brand-ink mt-1">
                  Compare Scace fit across East African verticals
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Preview industry playbook"
                className="bg-brand-surface-sage border-brand-border flex max-w-full gap-1 overflow-x-auto rounded-md border p-1 sm:flex-wrap"
              >
                {industries.map((item) => {
                  const active = item.slug === activeIndustry.slug;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedSlug(item.slug);
                        trackEvent('industries_spotlight_selected', {
                          slug: item.slug,
                          name: item.name,
                        });
                      }}
                      className={`font-label text-label-sm relative min-h-[40px] shrink-0 rounded-sm px-3.5 py-2 whitespace-nowrap transition-colors ${
                        active
                          ? 'text-brand-surface font-semibold'
                          : 'text-brand-ink-muted hover:text-brand-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="industry-spotlight-bg"
                          transition={SCACE_SPRING}
                          className="bg-brand-forest absolute inset-0 rounded-sm"
                        />
                      )}
                      <span className="relative z-10">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div
              key={activeIndustry.slug}
              initial={{opacity: 0.7, y: 6}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.18, ease: SCACE_EASE}}
              className="bg-brand-surface-sage border-brand-border grid grid-cols-1 gap-8 rounded-lg border p-6 sm:p-8 lg:grid-cols-12"
            >
              <div className="flex flex-col justify-between gap-6 lg:col-span-7">
                <div className="flex flex-col gap-3">
                  <span className="text-mono-sm text-brand-forest font-mono font-semibold uppercase">
                    {activeIndustry.tagline}
                  </span>
                  <h3 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                    {activeIndustry.headline}
                  </h3>
                  <p className="font-body text-body-md text-brand-ink-muted text-pretty">
                    {activeIndustry.summary}
                  </p>
                </div>

                {/* Benchmark Metrics */}
                <div className="border-brand-border bg-brand-surface divide-brand-border grid grid-cols-1 divide-y rounded-md border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {activeIndustry.heroMetrics.map((metric) => (
                    <div key={metric.label} className="p-4">
                      <p className="font-headline text-headline-sm text-brand-forest tabular-nums">
                        {metric.value}
                      </p>
                      <p className="font-body text-body-sm text-brand-ink-muted mt-0.5">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/industries/$slug"
                    params={{slug: activeIndustry.slug}}
                    onClick={() =>
                      trackNavigationClick({
                        label: `Read ${activeIndustry.name} Guide`,
                        destination: `/industries/${activeIndustry.slug}`,
                        area: 'section',
                      })
                    }
                    className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 py-2.5 whitespace-nowrap transition-colors"
                  >
                    <span>Explore {activeIndustry.name} Playbook</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/demo"
                    className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-muted font-label text-label-md inline-flex min-h-[44px] items-center rounded-sm border px-5 py-2.5 whitespace-nowrap transition-colors"
                  >
                    Request Sector Demo
                  </Link>
                </div>
              </div>

              {/* Recommended Scace Stack Panel */}
              <div className="bg-brand-forest-deep text-brand-on-dark flex flex-col justify-between gap-5 rounded-md p-6 lg:col-span-5">
                <div className="flex flex-col gap-3">
                  <span className="text-brand-lime font-mono text-xs font-semibold uppercase">
                    RECOMMENDED SCACE CONFIGURATION
                  </span>
                  <ul className="flex flex-col gap-2.5">
                    {activeIndustry.recommendedModules.map((mod) => (
                      <li
                        key={mod}
                        className="font-body text-body-sm flex items-start gap-2.5 text-white/90"
                      >
                        <CheckCircle2
                          className="text-brand-lime mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-brand-border-dark border-t pt-4">
                  <p className="font-body text-body-sm text-brand-on-dark-muted italic">
                    {activeIndustry.testimonialQuote}
                  </p>
                  <p className="font-label text-label-sm mt-2 text-white">
                    {activeIndustry.testimonialAuthor} ·{' '}
                    <span className="text-brand-on-dark-muted font-normal">
                      {activeIndustry.testimonialRole}
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* All Industry Playbook Cards */}
      <section className="bg-brand-surface-sage px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
              DEDICATED VERTICAL GUIDES
            </span>
            <h2 className="font-headline text-headline-md text-brand-ink">
              Deep-dive blueprints by business model
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {industries.map((industry) => {
              const Icon = getIndustryIcon(industry.slug);
              return (
                <article
                  key={industry.id}
                  className="bg-brand-surface border-brand-border flex flex-col justify-between overflow-hidden rounded-lg border transition-shadow duration-150 hover:shadow-sm"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden">
                      <OptimizedImage
                        media={industry.coverMedia}
                        width={760}
                        height={380}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="h-full w-full object-cover"
                        fallbackClassName="h-48 w-full text-headline-md"
                      />
                      <div
                        aria-hidden="true"
                        className="from-brand-forest-deep/85 via-brand-forest-deep/30 absolute inset-0 bg-gradient-to-t to-transparent"
                      />
                      <div className="absolute right-5 bottom-4 left-5 flex items-center justify-between gap-2 text-white">
                        <span className="font-mono text-xs font-semibold uppercase">
                          {industry.tagline}
                        </span>
                        <Icon className="text-brand-lime h-5 w-5 shrink-0" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 p-6">
                      <h3 className="font-headline text-headline-md text-brand-ink">
                        {industry.name}
                      </h3>
                      <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
                        {industry.summary}
                      </p>

                      {industry.painSolutions[0] && (
                        <div className="bg-brand-surface-sage border-brand-border mt-1 rounded-sm border p-3.5">
                          <p className="font-label text-label-sm text-brand-forest uppercase">
                            Key Outcome
                          </p>
                          <p className="font-body text-body-sm text-brand-ink mt-0.5">
                            {industry.painSolutions[0].howScaceFits}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border-brand-border flex items-center justify-between gap-4 border-t px-6 py-4">
                    <span className="text-brand-ink font-mono text-xs font-semibold tabular-nums">
                      {industry.dailyWorkflow.length} shift stages mapped
                    </span>
                    <Link
                      to="/industries/$slug"
                      params={{slug: industry.slug}}
                      aria-label={`Read full ${industry.name} workflow guide`}
                      onClick={() =>
                        trackNavigationClick({
                          label: industry.name,
                          destination: `/industries/${industry.slug}`,
                          area: 'section',
                        })
                      }
                      className="text-brand-forest font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap hover:underline"
                    >
                      <span>Read full guide</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
