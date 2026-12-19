import {createFileRoute, Link} from '@tanstack/react-router';
import {ArrowRight, Download, ExternalLink, ShieldCheck, Terminal} from 'lucide-react';
import {AndroidReleaseCard, PosReleaseCard, formatReleaseDate} from '@/components/AppDownloads';
import {RevealBlock} from '@/components/MotionPrimitives';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import {SEED_DOWNLOADS_PAGE, SEED_SITE_SETTINGS} from '@/sanity/seed';
import {getDownloadsPageFn} from '@/server/cms.functions';
import {FALLBACK_APP_RELEASES} from '@/server/releases';

export const Route = createFileRoute('/downloads')({
  loader: () => getDownloadsPageFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo ?? loaderData?.page?.seo,
      settings,
      fallbackTitle: 'Download Scace Apps — Android APK & Scace POS Desktop Releases',
      fallbackDescription:
        'Download the latest verified Scace Android APK and Scace POS desktop installers (Windows, macOS, Linux) directly from official GitHub Releases.',
      path: '/downloads',
      keywords: [
        'Scace download',
        'Scace Android APK',
        'Scace POS installer',
        'cyrilmwanzi erpm releases',
      ],
      jsonLd: [
        buildOrganizationJsonLd(settings),
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Downloads', path: '/downloads'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: DownloadsPage,
});

function DownloadsPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const page = loaderData?.page ?? SEED_DOWNLOADS_PAGE;
  const releases = loaderData?.releases ?? FALLBACK_APP_RELEASES;

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Editorial Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
          <RevealBlock immediate className="flex max-w-[780px] flex-col gap-4">
            <div className="text-brand-forest flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
              <span>{page.heroEyebrow}</span>
              <span aria-hidden="true" className="text-brand-border-dark/40">
                ·
              </span>
              <span className="text-brand-ink-muted font-normal tabular-nums">
                {releases.repository}
              </span>
            </div>

            <h1 className="font-headline text-brand-ink text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:text-[2.625rem] lg:text-[3rem]">
              {page.heroHeadlinePrefix}{' '}
              <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                {page.heroHeadlineAccent}
              </span>{' '}
              {page.heroHeadlineSuffix}
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[62ch] leading-relaxed text-pretty">
              {page.heroDescription}{' '}
              <a
                href={releases.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-forest font-medium hover:underline"
              >
                github.com/{releases.repository}
              </a>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={releases.android.apk.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 py-2.5 whitespace-nowrap transition-colors"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Android APK ({releases.android.tagName})</span>
              </a>
              <a
                href={releases.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-muted font-label text-label-md inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-5 py-2.5 whitespace-nowrap transition-colors"
              >
                <span>All GitHub Releases</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Main Two-Column Release Cards: Android APK + POS Desktop */}
      <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 lg:grid-cols-12">
          <div id="android" className="lg:col-span-5">
            <AndroidReleaseCard
              android={releases.android}
              releasesUrl={releases.releasesUrl}
              sourcePage="downloads_page"
              title={page.androidCardTitle}
              description={page.androidCardDescription}
            />
          </div>
          <div id="pos" className="lg:col-span-7">
            <PosReleaseCard
              pos={releases.pos}
              releasesUrl={releases.releasesUrl}
              sourcePage="downloads_page"
              title={page.posCardTitle}
              description={page.posCardDescription}
            />
          </div>
        </div>
      </section>

      {/* Verification + Recent Release History */}
      <section className="bg-brand-surface-sage border-brand-border border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="bg-brand-surface border-brand-border flex flex-col gap-4 rounded-lg border p-6 sm:p-8 lg:col-span-7">
            <div className="text-brand-forest flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-brand-ink">
                {page.verifyHeading}
              </h2>
            </div>
            <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
              {page.verifyDescription}
            </p>
            <div className="bg-brand-forest-deep text-brand-on-dark overflow-x-auto rounded-md p-4 font-mono text-xs leading-relaxed">
              <div className="text-brand-lime mb-1 flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Linux / macOS checksum verification</span>
              </div>
              <div>sha256sum -c {releases.android.apk.name}.sha256</div>
              <div className="text-brand-on-dark-muted mt-2">
                # Or check Windows PowerShell hash: Get-FileHash .\Scace.POS_*.exe -Algorithm SHA256
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/pos"
                className="text-brand-forest font-label text-label-md inline-flex items-center gap-1.5 whitespace-nowrap hover:underline"
              >
                <span>Explore Scace POS Features</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/workforce"
                className="text-brand-forest font-label text-label-md inline-flex items-center gap-1.5 whitespace-nowrap hover:underline"
              >
                <span>Explore Workforce Android</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="bg-brand-surface border-brand-border flex flex-col justify-between gap-4 rounded-lg border p-6 sm:p-8 lg:col-span-5">
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-brand-ink">
                {page.recentTagsHeading}
              </h2>
              <p className="font-body text-body-sm text-brand-ink-muted">
                {page.recentTagsDescription}
              </p>

              <div className="border-brand-border divide-brand-border divide-y rounded-md border">
                {releases.recentTags.map((tag) => (
                  <a
                    key={tag.tagName}
                    href={tag.releaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:bg-brand-surface-sage flex items-center justify-between gap-3 px-4 py-3 transition-colors"
                  >
                    <div>
                      <p className="text-brand-ink font-mono text-xs font-semibold tabular-nums">
                        {tag.tagName}
                      </p>
                      <p className="font-body text-brand-ink-muted text-xs tabular-nums">
                        {formatReleaseDate(tag.publishedAt)}
                      </p>
                    </div>
                    <div className="text-brand-forest flex items-center gap-2 font-mono text-xs">
                      <span>
                        {[tag.hasAndroid ? 'Android APK' : null, tag.hasPos ? 'POS Desktop' : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {page.bottomCtaLabel && page.bottomCtaTo && (
              <SmartLink
                href={page.bottomCtaTo}
                className="border-brand-border bg-brand-surface-sage text-brand-ink hover:bg-brand-surface-muted font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm border px-4 py-2.5 whitespace-nowrap transition-colors"
              >
                {page.bottomCtaLabel}
              </SmartLink>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
