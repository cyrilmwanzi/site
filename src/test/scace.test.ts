import fs from 'fs';
import path from 'path';
import {describe, expect, it, vi} from 'vitest';
import {mergeRouteSeo} from '@/lib/seo';
import {buildWebpImageUrl, buildWebpSrcSet} from '@/sanity/image';
import {
  fetchBlogPostBySlug,
  fetchBlogPosts,
  fetchIndustries,
  fetchIndustryBySlug,
  fetchPageSeo,
} from '@/sanity/queries';
import {
  SEED_BLOG_POSTS,
  SEED_COMPARISON_ROWS,
  SEED_HOME_PAGE,
  SEED_INDUSTRIES,
  SEED_INTEGRATIONS,
  SEED_PRICING_TIERS,
  SEED_SITE_SETTINGS,
  SEED_SOLUTIONS,
  SEED_WORKFORCE_PAGE,
} from '@/sanity/seed';
import {
  buildPublicSitemapEntries,
  buildRobotsTxt,
  buildSitemapXml,
  PUBLIC_SITEMAP_ENTRIES,
} from '@/server/sitemap';

describe('Sanity WebP Image Optimization & Dynamic Route SEO', () => {
  const sampleSanityImage = {
    _type: 'image' as const,
    asset: {
      _ref: 'image-abc123def456-1200x800-jpg',
      _type: 'reference' as const,
    },
  };

  it('generates Sanity CDN URLs forced to WebP format with quality and dimensions', () => {
    const url = buildWebpImageUrl(sampleSanityImage, {width: 800, height: 600, quality: 82});
    expect(url).toBeTruthy();
    expect(url).toContain('fm=webp');
    expect(url).toContain('q=82');
    expect(url).toContain('w=800');
    expect(url).toContain('h=600');
  });

  it('builds responsive WebP srcSet widths', () => {
    const srcSet = buildWebpSrcSet(sampleSanityImage, [400, 800]);
    expect(srcSet).toContain('fm=webp');
    expect(srcSet).toContain('400w');
    expect(srcSet).toContain('800w');
  });

  it('returns null or undefined gracefully when Sanity asset or widths are missing', () => {
    expect(buildWebpImageUrl(null)).toBeNull();
    expect(buildWebpImageUrl({})).toBeNull();
    expect(buildWebpSrcSet(sampleSanityImage, [])).toBe('');
  });

  it('merges Sanity SEO metadata with 1200x630 WebP OpenGraph image and canonical URL', () => {
    const head = mergeRouteSeo({
      sanitySeo: {
        metaTitle: 'Sanity Bakery Playbook — Scace',
        metaDescription:
          'Run commissary dough BOMs, multi-branch van transfers, and 1.4s M-Pesa POS checkouts across East Africa.',
        focusKeywords: ['bakery software Kenya', 'Scace POS'],
        ogImage: sampleSanityImage,
      },
      settings: SEED_SITE_SETTINGS,
      fallbackTitle: 'Fallback Title',
      fallbackDescription: 'Fallback Description',
      path: '/industries/bakery',
    });

    const ogImageMeta = head.meta.find((m) => m.property === 'og:image');
    expect(ogImageMeta?.content).toContain('fm=webp');
    expect(ogImageMeta?.content).toContain('w=1200');
    expect(ogImageMeta?.content).toContain('h=630');
    expect(head.links[0]?.href).toBe('https://scace.io/industries/bakery');
    expect(head.meta.find((m) => m.name === 'keywords')?.content).toContain(
      'bakery software Kenya',
    );
  });
});

describe('Automated Sitemap & Robots.txt Generation', () => {
  it('generates valid XML sitemap containing all Scace public routes, industries, and blog posts', () => {
    const entries = buildPublicSitemapEntries(
      SEED_BLOG_POSTS.map((post) => ({slug: post.slug, publishedAt: post.publishedAt})),
      SEED_INDUSTRIES.map((ind) => ({slug: ind.slug, publishedAt: ind.publishedAt})),
    );
    const xml = buildSitemapXml('https://scace.io', entries, '2026-11-30');
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<loc>https://scace.io</loc>');
    expect(xml).toContain('<loc>https://scace.io/solutions</loc>');
    expect(xml).toContain('<loc>https://scace.io/industries</loc>');
    expect(xml).toContain('<loc>https://scace.io/industries/bakery</loc>');
    expect(xml).toContain('<loc>https://scace.io/industries/restaurant</loc>');
    expect(xml).toContain('<loc>https://scace.io/integrations</loc>');
    expect(xml).toContain('<loc>https://scace.io/pricing</loc>');
    expect(xml).toContain('<loc>https://scace.io/blogs</loc>');
    expect(xml).toContain(`<loc>https://scace.io/blogs/${SEED_BLOG_POSTS[0].slug}</loc>`);
    expect(xml).toContain('<loc>https://scace.io/demo</loc>');
    expect(xml).toContain('<lastmod>2026-11-30</lastmod>');
  });

  it('includes /blogs and /industries in static PUBLIC_SITEMAP_ENTRIES', () => {
    expect(PUBLIC_SITEMAP_ENTRIES.some((entry) => entry.path === '/blogs')).toBe(true);
    expect(PUBLIC_SITEMAP_ENTRIES.some((entry) => entry.path === '/industries')).toBe(true);
  });

  it('generates robots.txt disallowing studio/auth routes and linking sitemap', () => {
    const robots = buildRobotsTxt('https://scace.io');
    expect(robots).toContain('Disallow: /studio');
    expect(robots).toContain('Sitemap: https://scace.io/sitemap.xml');
  });
});

describe('Scace Seed Content, Industries & Blogs Completeness', () => {
  it('contains 6 non-ERP modular options, 4 industry playbooks, 9 integrations, 3 pricing tiers, and comparison rows', () => {
    expect(SEED_SOLUTIONS).toHaveLength(6);
    expect(SEED_SOLUTIONS.some((mod) => mod.id === 'erp')).toBe(false);
    expect(SEED_SOLUTIONS.find((mod) => mod.id === 'auth')?.ctaTo).toBe(
      'https://auth.scace.io/sign-in',
    );
    expect(SEED_HOME_PAGE.primaryCtaTo).toBe('https://auth.scace.io/sign-up');
    expect(SEED_WORKFORCE_PAGE.features).toHaveLength(4);
    expect(SEED_INDUSTRIES).toHaveLength(4);
    expect(SEED_INTEGRATIONS).toHaveLength(9);
    expect(SEED_PRICING_TIERS).toHaveLength(3);
    expect(SEED_COMPARISON_ROWS).toHaveLength(4);
    expect(SEED_HOME_PAGE.stats).toHaveLength(3);
  });

  it('serves seeded industry playbooks and page SEO configs by slug/route', async () => {
    const [industries, bakery, restaurant, solutionsSeo] = await Promise.all([
      fetchIndustries(),
      fetchIndustryBySlug('bakery'),
      fetchIndustryBySlug('restaurant'),
      fetchPageSeo('/solutions'),
    ]);

    expect(industries).toHaveLength(4);
    expect(bakery?.name).toBe('Bakeries & Patisseries');
    expect(bakery?.dailyWorkflow.length).toBeGreaterThanOrEqual(4);
    expect(restaurant?.name).toBe('Restaurants, Cafés & Quick Service');
    expect(solutionsSeo?.metaTitle).toContain('Solutions');
  });

  it('serves seeded blog posts and resolves individual blog articles by slug', async () => {
    const posts = await fetchBlogPosts();
    expect(posts).toHaveLength(4);

    const first = await fetchBlogPostBySlug(SEED_BLOG_POSTS[0].slug);
    expect(first?.title).toBe(SEED_BLOG_POSTS[0].title);
    expect(first?.sections.length).toBeGreaterThan(0);

    const missing = await fetchBlogPostBySlug('non-existent-slug-check');
    expect(missing).toBeNull();
  });
});

describe('Sentry Deep Error Handling & PostHog Flow Tracking', () => {
  it('handles Sentry exception capturing and message dispatch without crashing', async () => {
    const {captureException, captureMessage, setSentryUser, addBreadcrumb} =
      await import('@/lib/sentry');
    expect(() => {
      captureException(new Error('Test operational error'), {module: 'test'});
      captureMessage('Test informational operational breadcrumb', 'info');
      setSentryUser({id: 'usr-123', email: 'test@scace.io'});
      addBreadcrumb({category: 'test', message: 'Test breadcrumb'});
    }).not.toThrow();
  });

  it('handles PostHog event tracking, route movement steps, pageviews, and user identification without crashing', async () => {
    const {
      trackEvent,
      trackPageView,
      trackNavigationClick,
      flushCurrentRouteDwell,
      getRouteGroup,
      identifyUser,
      resetUser,
    } = await import('@/lib/posthog');
    expect(getRouteGroup('/pos')).toBe('product_pos');
    expect(getRouteGroup('/production')).toBe('product_production');
    expect(getRouteGroup('/industries/bakery')).toBe('industry_playbooks');
    expect(() => {
      trackEvent('pricing_plan_selected', {tier: 'Growth'});
      trackPageView('https://scace.io/pos', {path: '/pos'});
      trackPageView('https://scace.io/industries/bakery', {path: '/industries/bakery'});
      trackNavigationClick({
        label: 'Start 14-Day Free Trial',
        destination: 'https://auth.scace.io/sign-up',
        area: 'hero',
      });
      flushCurrentRouteDwell('pagehide');
      identifyUser('cashier-001@scace.io', {role: 'cashier'});
      resetUser();
    }).not.toThrow();
  });
});

describe('Sanity CMS Integration, Schemas & Defensive Fetchers', () => {
  it('registers all 23 Sanity schemas including all page singletons, seoMetadata, pageSeo, and industryPage', async () => {
    const {sanitySchemaTypes} = await import('@/sanity/schemas');
    const names = sanitySchemaTypes.map((schema) => schema.name);
    expect(names).toEqual([
      'seoMetadata',
      'siteSettings',
      'pageSeo',
      'homePage',
      'workforcePage',
      'solutionsPage',
      'industriesPage',
      'integrationsPage',
      'pricingPage',
      'erpPage',
      'posPage',
      'productionPage',
      'blogsPage',
      'demoPage',
      'downloadsPage',
      'solutionModule',
      'industryPage',
      'integrationItem',
      'pricingTier',
      'pricingComparisonRow',
      'testimonial',
      'demoLead',
      'blogPost',
    ]);
    expect(new Set(names).size).toBe(23);
  });

  it('configures Sanity Studio at /studio with singleton structure filtering', async () => {
    const {default: studioConfig} = await import('../../sanity.config');
    const singleConfig = Array.isArray(studioConfig) ? studioConfig[0] : studioConfig;
    expect(singleConfig.basePath).toBe('/studio');
    expect(singleConfig.title).toBe('Scace Operations CMS');
    expect(singleConfig.schema?.types).toHaveLength(23);
    expect((singleConfig.plugins ?? []).length).toBeGreaterThanOrEqual(2);
  });

  it('reports seed-fallback diagnostics safely when SANITY_PROJECT_ID is unset', async () => {
    const {verifySanityConnection} = await import('@/sanity/client');
    const health = await verifySanityConnection();
    expect(health.configured).toBe(false);
    expect(health.reachable).toBe(false);
    expect(health.mode).toBe('seed-fallback');
    expect(health.documentCount).toBe(0);
    expect(health.dataset).toBe('production');
  });

  it('returns complete fallback datasets for home, solutions, industries, integrations, pricing, and site settings', async () => {
    const {
      fetchSiteSettings,
      fetchHomePage,
      fetchWorkforcePage,
      fetchSolutions,
      fetchIndustries: fetchSeedIndustries,
      fetchIntegrations,
      fetchPricingData,
      fetchBlogSlugs,
      fetchIndustrySlugs,
    } = await import('@/sanity/queries');

    const [
      settings,
      home,
      workforce,
      solutions,
      industries,
      integrations,
      pricing,
      slugs,
      indSlugs,
    ] = await Promise.all([
      fetchSiteSettings(),
      fetchHomePage(),
      fetchWorkforcePage(),
      fetchSolutions(),
      fetchSeedIndustries(),
      fetchIntegrations(),
      fetchPricingData(),
      fetchBlogSlugs(),
      fetchIndustrySlugs(),
    ]);

    expect(settings.brandName).toBe('Scace');
    expect(home.partners.length).toBeGreaterThan(0);
    expect(workforce.features).toHaveLength(4);
    expect(solutions).toHaveLength(6);
    expect(industries).toHaveLength(4);
    expect(integrations).toHaveLength(9);
    expect(pricing.tiers).toHaveLength(3);
    expect(pricing.comparisonRows).toHaveLength(4);
    expect(slugs).toHaveLength(4);
    expect(indSlugs).toHaveLength(4);
  });

  it('normalizes partial live Sanity documents and reports live-cdn health when configured', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_SANITY_PROJECT_ID', 'scace-live-test');
    vi.stubEnv('VITE_SANITY_DATASET', 'production');

    const mockFetch = vi.fn(async (query: string) => {
      if (query.startsWith('count(')) {
        return 18;
      }
      if (query.includes('_type == "solutionModule"')) {
        return [{id: 'sol-1', title: 'Custom POS'}];
      }
      if (query.includes('_type == "industryPage"')) {
        return [{slug: 'bakery', name: 'Artisan Bakeries Live'}];
      }
      if (query.includes('_type == "integrationItem"')) {
        return [{id: 'int-1', name: 'M-Pesa Daraja'}];
      }
      if (query.includes('_type == "pricingTier"')) {
        return [{id: 'tier-1', name: 'Starter Custom'}];
      }
      if (query.includes('_type == "pricingComparisonRow"')) {
        return [{id: 'row-1', capability: 'Branch Sync'}];
      }
      if (query.includes('_type == "blogPost"') && !query.includes('defined(slug.current)')) {
        return [{slug: 'live-sanity-post', title: 'Live Sanity Operations Note'}];
      }
      if (query.includes('_type == "homePage"')) {
        return {heroHeadlineAccent: 'commerce'};
      }
      if (query.includes('_type == "workforcePage"')) {
        return {heroHeadlineAccent: 'rosters', androidVersionBadge: 'Android 14 Live'};
      }
      return null;
    });

    vi.doMock('@sanity/client', () => ({
      createClient: vi.fn(() => ({
        fetch: mockFetch,
      })),
    }));

    const {verifySanityConnection} = await import('@/sanity/client');
    const {
      fetchSolutions,
      fetchIndustries: fetchLiveIndustries,
      fetchIntegrations,
      fetchPricingData,
      fetchBlogPosts: fetchLiveBlogPosts,
      fetchHomePage,
      fetchWorkforcePage,
    } = await import('@/sanity/queries');

    const health = await verifySanityConnection();
    expect(health.configured).toBe(true);
    expect(health.reachable).toBe(true);
    expect(health.mode).toBe('live-cdn');
    expect(health.documentCount).toBe(18);

    const [solutions, industries, integrations, pricing, posts, home, workforce] =
      await Promise.all([
        fetchSolutions(),
        fetchLiveIndustries(),
        fetchIntegrations(),
        fetchPricingData(),
        fetchLiveBlogPosts(),
        fetchHomePage(),
        fetchWorkforcePage(),
      ]);

    expect(solutions[0].title).toBe('Custom POS');
    expect(Array.isArray(solutions[0].tags)).toBe(true);
    expect(industries[0].name).toBe('Artisan Bakeries Live');
    expect(integrations[0].name).toBe('M-Pesa Daraja');
    expect(pricing.tiers[0].name).toBe('Starter Custom');
    expect(Array.isArray(pricing.tiers[0].features)).toBe(true);
    expect(pricing.comparisonRows[0].capability).toBe('Branch Sync');
    expect(posts[0].slug).toBe('live-sanity-post');
    expect(home.heroHeadlineAccent).toBe('commerce');
    expect(home.partners.length).toBeGreaterThan(0);
    expect(workforce.heroHeadlineAccent).toBe('rosters');
    expect(workforce.androidVersionBadge).toBe('Android 14 Live');
    expect(workforce.features.length).toBeGreaterThan(0);

    vi.unstubAllEnvs();
    vi.doUnmock('@sanity/client');
    vi.resetModules();
  });
});

describe('Docker Compose Production & Reverse Proxy Deployment', () => {
  it('defines a valid docker-compose.yml pulling the image from ghcr.io without exposing ports', () => {
    const composePath = path.resolve(process.cwd(), 'docker-compose.yml');
    expect(fs.existsSync(composePath)).toBe(true);

    const composeContent = fs.readFileSync(composePath, 'utf8');

    // Verify it pulls from ghcr.io
    expect(composeContent).toContain('ghcr.io');
    expect(composeContent).toMatch(/image:\s*\$\{IMAGE:-ghcr\.io\/[^}]+\}/);

    // Verify pull policy is always to pull latest image from ghcr.io
    expect(composeContent).toContain('pull_policy: always');

    // Verify ports are not exposed or published to the host
    expect(composeContent).not.toMatch(/^\s*ports:\s*$/m);
    expect(composeContent).not.toMatch(/^\s*expose:\s*$/m);

    // Verify healthcheck and internal network for reverse proxy
    expect(composeContent).toContain('healthcheck:');
    expect(composeContent).toContain('proxy_net');

    // Verify container name
    expect(composeContent).toContain('container_name: scace-site');
  });

  it('resolves runtime environment variables dynamically after build without leaking server secrets', async () => {
    const dockerfileContent = fs.readFileSync(path.resolve(process.cwd(), 'Dockerfile'), 'utf8');
    expect(dockerfileContent).toContain(
      'CMD ["node", "--env-file-if-exists=.env", ".output/server/index.mjs"]',
    );

    const {
      getPublicEnv,
      getServerPublicRuntimeEnv,
      hydrateRuntimePublicEnv,
      resetRuntimePublicEnv,
    } = await import('@/lib/runtime-env');
    const {getCanonicalBaseUrl, resolveRequestOrigin} = await import('@/lib/seo');
    const {sanityEnv, isSanityConfigured} = await import('@/sanity/env');

    vi.stubEnv('APP_URL', 'https://runtime.scace.example');
    vi.stubEnv('VITE_SANITY_PROJECT_ID', 'proj-runtime-99');
    vi.stubEnv('VITE_SANITY_DATASET', 'staging');
    vi.stubEnv('VITE_SANITY_API_VERSION', '2026-01-15');
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_runtime_key');
    vi.stubEnv('VITE_SENTRY_DSN', 'https://public@sentry.example/1');
    vi.stubEnv('SANITY_API_TOKEN', 'secret_write_token_must_not_leak');
    vi.stubEnv('SENTRY_DSN', 'https://secret@sentry.example/2');
    vi.stubEnv('GEMINI_API_KEY', 'secret_gemini_key');

    const serverPublicEnv = getServerPublicRuntimeEnv();
    expect(serverPublicEnv).toEqual({
      APP_URL: 'https://runtime.scace.example',
      VITE_SANITY_PROJECT_ID: 'proj-runtime-99',
      VITE_SANITY_DATASET: 'staging',
      VITE_SANITY_API_VERSION: '2026-01-15',
      VITE_SENTRY_DSN: 'https://public@sentry.example/1',
      VITE_POSTHOG_KEY: 'phc_runtime_key',
      VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
    });

    // Server-only secrets must never be serialized into public runtime env
    const serialized = JSON.stringify(serverPublicEnv);
    expect(serialized).not.toContain('secret_write_token_must_not_leak');
    expect(serialized).not.toContain('https://secret@sentry.example/2');
    expect(serialized).not.toContain('secret_gemini_key');

    // Dynamic getters on Sanity env and image builder pick up runtime values immediately
    expect(isSanityConfigured()).toBe(true);
    expect(sanityEnv.projectId).toBe('proj-runtime-99');
    expect(sanityEnv.dataset).toBe('staging');
    expect(sanityEnv.apiVersion).toBe('2026-01-15');
    expect(getPublicEnv('VITE_POSTHOG_KEY')).toBe('phc_runtime_key');
    expect(getCanonicalBaseUrl()).toBe('https://runtime.scace.example');
    expect(getCanonicalBaseUrl(SEED_SITE_SETTINGS.siteUrl)).toBe('https://scace.io');
    expect(
      resolveRequestOrigin(
        new Request('http://127.0.0.1:3000/sitemap.xml', {
          headers: {'x-forwarded-host': 'proxy.scace.io', 'x-forwarded-proto': 'https'},
        }),
      ),
    ).toBe('https://runtime.scace.example');

    const imgUrl = buildWebpImageUrl({
      _type: 'image',
      asset: {_ref: 'image-abc123def456-1200x800-jpg', _type: 'reference'},
    });
    expect(imgUrl).toContain('cdn.sanity.io/images/proj-runtime-99/staging/');

    // Browser hydration helper is a no-op on server and can be safely reset
    hydrateRuntimePublicEnv(serverPublicEnv);
    resetRuntimePublicEnv();
    vi.unstubAllEnvs();
  });
});

describe('GitHub Releases Download Proxy', () => {
  it('includes /downloads in PUBLIC_SITEMAP_ENTRIES', () => {
    expect(PUBLIC_SITEMAP_ENTRIES.some((entry) => entry.path === '/downloads')).toBe(true);
  });

  it('extracts latest Android APK and POS Desktop installers as proxied URLs without exposing GitHub links', async () => {
    const {
      fetchLatestAppReleases,
      isSafeReleaseSegment,
      isTrustedAssetRedirectUrl,
      isTrustedGitHubUrl,
      parseGitHubReleasesPayload,
      resetReleasesCache,
    } = await import('@/server/releases');

    expect(
      isTrustedGitHubUrl(
        'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.4/scace-v1.2.4.apk',
      ),
    ).toBe(true);
    expect(
      isTrustedGitHubUrl('https://api.github.com/repos/cyrilmwanzi/erpm/releases/assets/101'),
    ).toBe(true);
    expect(isTrustedGitHubUrl('https://evil.example.com/scace-v1.2.4.apk')).toBe(false);
    expect(isTrustedGitHubUrl('https://user:pass@api.github.com/repos/cyrilmwanzi/erpm/')).toBe(
      false,
    );
    expect(isTrustedGitHubUrl('javascript:alert(1)')).toBe(false);

    expect(
      isTrustedAssetRedirectUrl('https://objects.githubusercontent.com/github-production-release'),
    ).toBe(true);
    expect(isTrustedAssetRedirectUrl('https://release-assets.githubusercontent.com/file.apk')).toBe(
      true,
    );
    expect(isTrustedAssetRedirectUrl('https://evil.example.com/file.apk')).toBe(false);
    expect(isTrustedAssetRedirectUrl('http://objects.githubusercontent.com/file.apk')).toBe(false);

    expect(isSafeReleaseSegment('v1.2.4')).toBe(true);
    expect(isSafeReleaseSegment('scace-v1.2.4.apk')).toBe(true);
    expect(isSafeReleaseSegment('../secret')).toBe(false);
    expect(isSafeReleaseSegment('a/b')).toBe(false);

    const parsed = parseGitHubReleasesPayload([
      {
        tag_name: 'v1.2.5',
        name: 'Scace v1.2.5',
        draft: false,
        prerelease: false,
        published_at: '2026-12-18T12:40:57Z',
        html_url: 'https://github.com/cyrilmwanzi/erpm/releases/tag/v1.2.5',
        assets: [
          {
            id: 101,
            name: 'scace-v1.2.5.apk',
            size: 32000000,
            digest: 'sha256:ba58208b535cae8cbe360911a10826db5fe1fa1454d74d39e20a40369648dc9d',
            url: 'https://api.github.com/repos/cyrilmwanzi/erpm/releases/assets/101',
            browser_download_url:
              'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.5/scace-v1.2.5.apk',
          },
          {
            id: 102,
            name: 'scace-v1.2.5.apk.sha256',
            size: 83,
            url: 'https://api.github.com/repos/cyrilmwanzi/erpm/releases/assets/102',
            browser_download_url:
              'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.5/scace-v1.2.5.apk.sha256',
          },
        ],
      },
      {
        tag_name: 'v1.2.3',
        name: 'Scace v1.2.3',
        draft: false,
        prerelease: false,
        published_at: '2026-12-14T12:59:01Z',
        html_url: 'https://github.com/cyrilmwanzi/erpm/releases/tag/v1.2.3',
        assets: [
          {
            id: 201,
            name: 'Scace.POS_4.12.0_x64-setup.exe',
            size: 5774467,
            url: 'https://api.github.com/repos/cyrilmwanzi/erpm/releases/assets/201',
            browser_download_url:
              'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.3/Scace.POS_4.12.0_x64-setup.exe',
          },
          {
            id: 202,
            name: 'Scace.POS_4.12.0_universal.dmg',
            size: 16122569,
            url: 'https://api.github.com/repos/cyrilmwanzi/erpm/releases/assets/202',
            browser_download_url:
              'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.3/Scace.POS_4.12.0_universal.dmg',
          },
          {
            id: 203,
            name: 'Scace.POS_4.12.0_amd64.deb',
            size: 9212730,
            url: 'https://api.github.com/repos/cyrilmwanzi/erpm/releases/assets/203',
            browser_download_url:
              'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.3/Scace.POS_4.12.0_amd64.deb',
          },
          {
            id: 204,
            name: 'linuxdeploy-plugin-gtk.sh',
            size: 14640,
            browser_download_url:
              'https://github.com/cyrilmwanzi/erpm/releases/download/v1.2.3/linuxdeploy-plugin-gtk.sh',
          },
          {
            id: 205,
            name: 'Scace.POS_4.12.0_x64.msi',
            size: 1000,
            browser_download_url: 'https://untrusted.example.com/malicious.msi',
          },
        ],
      },
    ]);

    expect(parsed.source).toBe('github-live');
    expect(parsed.android.tagName).toBe('v1.2.5');
    expect(parsed.android.apk.downloadUrl).toBe('/api/downloads/v1.2.5/scace-v1.2.5.apk');
    expect(parsed.android.apk.checksumFileUrl).toBe(
      '/api/downloads/v1.2.5/scace-v1.2.5.apk.sha256',
    );
    expect(parsed.pos.tagName).toBe('v1.2.3');
    expect(parsed.pos.appVersion).toBe('4.12.0');
    expect(parsed.pos.installers.map((i) => i.name)).toEqual([
      'Scace.POS_4.12.0_x64-setup.exe',
      'Scace.POS_4.12.0_universal.dmg',
      'Scace.POS_4.12.0_amd64.deb',
    ]);

    // Zero GitHub URLs or repo slug leaked anywhere in client payload
    const serialized = JSON.stringify(parsed);
    expect(serialized).not.toContain('github.com');
    expect(serialized).not.toContain('githubusercontent.com');
    expect(serialized).not.toContain('cyrilmwanzi/erpm');

    resetReleasesCache();
    const fallback = await fetchLatestAppReleases({
      forceRefresh: true,
      fetchImpl: (async () => {
        throw new Error('Network offline');
      }) as unknown as typeof fetch,
    });
    expect(fallback.source).toBe('fallback-snapshot');
    expect(fallback.android.apk.downloadUrl).toBe('/api/downloads/v1.2.4/scace-v1.2.4.apk');
    expect(JSON.stringify(fallback)).not.toContain('github.com');
    expect(fallback.pos.installers.length).toBeGreaterThanOrEqual(6);
  });

  it('proxies private-repo assets with bearer token, strips auth on redirect, and blocks unsafe requests', async () => {
    const {proxyReleaseAsset, resetReleasesCache} = await import('@/server/releases');
    const prevToken = process.env.GITHUB_RELEASES_TOKEN;
    const prevRepo = process.env.GITHUB_RELEASES_REPO;

    process.env.GITHUB_RELEASES_REPO = 'acme-private/scace-apps';
    process.env.GITHUB_RELEASES_TOKEN = 'ghp_test_secret_token_value';
    resetReleasesCache();

    const calls: Array<{url: string; headers: Headers; redirect?: RequestRedirect}> = [];
    const mockReleases = [
      {
        tag_name: 'v2.0.0',
        draft: false,
        prerelease: false,
        published_at: '2026-12-20T00:00:00Z',
        assets: [
          {
            id: 901,
            name: 'scace-v2.0.0.apk',
            size: 11,
            url: 'https://api.github.com/repos/acme-private/scace-apps/releases/assets/901',
          },
          {
            id: 902,
            name: 'unrelated-script.sh',
            size: 12,
            url: 'https://api.github.com/repos/acme-private/scace-apps/releases/assets/902',
          },
        ],
      },
    ];

    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      calls.push({url, headers, redirect: init?.redirect});

      if (url.includes('/releases?per_page=')) {
        return new Response(JSON.stringify(mockReleases), {
          status: 200,
          headers: {'Content-Type': 'application/json'},
        });
      }
      if (url === 'https://api.github.com/repos/acme-private/scace-apps/releases/assets/901') {
        return new Response(null, {
          status: 302,
          headers: {
            Location: 'https://objects.githubusercontent.com/signed/scace-v2.0.0.apk?sig=abc',
          },
        });
      }
      if (url.startsWith('https://objects.githubusercontent.com/signed/')) {
        return new Response('APK-PAYLOAD', {
          status: 200,
          headers: {'Content-Length': '11'},
        });
      }
      return new Response('not found', {status: 404});
    }) as unknown as typeof fetch;

    try {
      // Traversal / unsafe params rejected with 400
      const badRes = await proxyReleaseAsset({
        tag: '../etc',
        filename: 'passwd',
        fetchImpl,
      });
      expect(badRes.status).toBe(400);

      // Non-allowlisted repo asset rejected with 404
      const disallowedRes = await proxyReleaseAsset({
        tag: 'v2.0.0',
        filename: 'unrelated-script.sh',
        fetchImpl,
      });
      expect(disallowedRes.status).toBe(404);

      // Valid GET proxies bytes, sends token to API only, strips token on CDN redirect
      const okRes = await proxyReleaseAsset({
        tag: 'v2.0.0',
        filename: 'scace-v2.0.0.apk',
        method: 'GET',
        fetchImpl,
      });
      expect(okRes.status).toBe(200);
      expect(await okRes.text()).toBe('APK-PAYLOAD');
      expect(okRes.headers.get('content-type')).toBe('application/vnd.android.package-archive');
      expect(okRes.headers.get('content-disposition')).toBe(
        'attachment; filename="scace-v2.0.0.apk"',
      );
      expect(okRes.headers.get('x-content-type-options')).toBe('nosniff');
      expect(okRes.headers.get('cache-control')).toBe('private, max-age=300');
      expect(okRes.headers.get('location')).toBeNull();

      const apiAssetCall = calls.find((c) => c.url.endsWith('/releases/assets/901'));
      const cdnCall = calls.find((c) => c.url.startsWith('https://objects.githubusercontent.com/'));
      expect(apiAssetCall?.headers.get('authorization')).toBe('Bearer ghp_test_secret_token_value');
      expect(apiAssetCall?.redirect).toBe('manual');
      expect(cdnCall?.headers.get('authorization')).toBeNull();
      expect(cdnCall?.redirect).toBe('error');

      // HEAD returns metadata without body
      const headRes = await proxyReleaseAsset({
        tag: 'v2.0.0',
        filename: 'scace-v2.0.0.apk',
        method: 'HEAD',
        fetchImpl,
      });
      expect(headRes.status).toBe(200);
      expect(headRes.headers.get('content-length')).toBe('11');
      expect(await headRes.text()).toBe('');

      // Untrusted redirect host is blocked and never leaks token or URL
      const untrustedRedirectRes = await proxyReleaseAsset({
        tag: 'v2.0.0',
        filename: 'scace-v2.0.0.apk',
        fetchImpl: (async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes('/releases/assets/901')) {
            return new Response(null, {
              status: 302,
              headers: {Location: 'https://evil.example.com/steal'},
            });
          }
          return new Response('unexpected', {status: 500});
        }) as unknown as typeof fetch,
      });
      expect(untrustedRedirectRes.status).toBe(502);
      const errBody = await untrustedRedirectRes.text();
      expect(errBody).not.toContain('ghp_test_secret_token_value');
      expect(errBody).not.toContain('evil.example.com');
      expect(errBody).not.toContain('acme-private');
    } finally {
      resetReleasesCache();
      if (prevToken === undefined) {
        delete process.env.GITHUB_RELEASES_TOKEN;
      } else {
        process.env.GITHUB_RELEASES_TOKEN = prevToken;
      }
      if (prevRepo === undefined) {
        delete process.env.GITHUB_RELEASES_REPO;
      } else {
        process.env.GITHUB_RELEASES_REPO = prevRepo;
      }
    }
  });
});

describe('CMS Merge Helpers, Link Safety, Demo Lead Security, Dynamic SEO & Seed Script', () => {
  it('merges partial Sanity docs over seed without overwriting populated fields with blanks', async () => {
    const {mergeWithSeed} = await import('@/sanity/merge');
    const seed = {
      title: 'Default Title',
      count: 10,
      enabled: true,
      tags: ['alpha', 'beta'],
      nested: {heading: 'Seed Heading', hidden: false},
    };

    const merged = mergeWithSeed(seed, {
      title: '   ',
      count: 0,
      enabled: false,
      tags: [],
      nested: {heading: 'Live Heading', hidden: true},
    });

    expect(merged.title).toBe('Default Title');
    expect(merged.count).toBe(0);
    expect(merged.enabled).toBe(false);
    expect(merged.tags).toEqual(['alpha', 'beta']);
    expect(merged.nested).toEqual({heading: 'Live Heading', hidden: true});
  });

  it('validates safe internal paths and https URLs while rejecting unsafe protocols', async () => {
    const {isExternalHref, isSafeHref, normalizeHref} = await import('@/sanity/merge');

    expect(isSafeHref('/pricing')).toBe(true);
    expect(isSafeHref('https://auth.scace.io/sign-up')).toBe(true);
    expect(isSafeHref('//evil.example.com')).toBe(false);
    expect(isSafeHref('http://insecure.example.com')).toBe(false);
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('   ')).toBe(false);

    expect(isExternalHref('https://auth.scace.io/sign-in')).toBe(true);
    expect(isExternalHref('/solutions')).toBe(false);

    expect(normalizeHref('javascript:void(0)', '/demo')).toBe('/demo');
    expect(normalizeHref('/pos', '/demo')).toBe('/pos');
  });

  it('prefixes demoLead document IDs with demoLead. so leads stay private', async () => {
    const {buildDemoLeadDocument} = await import('@/server/cms.functions');
    const doc = buildDemoLeadDocument(
      {
        fullName: 'Jane Doe',
        workEmail: 'jane@example.co.ke',
        companyName: 'Savannah Bakery',
        branchCount: '3 – 10 locations',
        industryFocus: 'Bakery & Patisserie',
        selectedModules: ['Scace POS & M-Pesa STK'],
      },
      '2026-12-19T12:00:00.000Z',
      '00000000-0000-4000-8000-000000000001',
    );
    expect(doc._id).toBe('demoLead.00000000-0000-4000-8000-000000000001');
    expect(doc._type).toBe('demoLead');
    expect(doc.submittedAt).toBe('2026-12-19T12:00:00.000Z');
  });

  it('computes dynamic Organization JSON-LD offer prices from pricing tiers', async () => {
    const {buildOrganizationJsonLd} = await import('@/lib/seo');
    const jsonLd = buildOrganizationJsonLd(SEED_SITE_SETTINGS, [
      {...SEED_PRICING_TIERS[0], monthlyPriceKsh: 7500},
      {...SEED_PRICING_TIERS[1], monthlyPriceKsh: 22000},
      {...SEED_PRICING_TIERS[2], monthlyPriceKsh: 55000},
    ]);
    const offers = jsonLd.offers as {lowPrice?: string; highPrice?: string; priceCurrency?: string};
    expect(offers.lowPrice).toBe('7500');
    expect(offers.highPrice).toBe('55000');
    expect(offers.priceCurrency).toBe('KES');
  });

  it('excludes noIndex blog posts, noIndex industries, and excludedPaths from sitemap entries', () => {
    const entries = buildPublicSitemapEntries(
      [
        {slug: 'public-post', publishedAt: '2026-12-01'},
        {slug: 'hidden-post', publishedAt: '2026-12-02', noIndex: true},
      ],
      [
        {slug: 'bakery', publishedAt: '2026-12-01'},
        {slug: 'private-vertical', publishedAt: '2026-12-02', noIndex: true},
      ],
      ['/downloads'],
    );
    const paths = entries.map((e) => e.path);
    expect(paths).toContain('/blogs/public-post');
    expect(paths).not.toContain('/blogs/hidden-post');
    expect(paths).toContain('/industries/bakery');
    expect(paths).not.toContain('/industries/private-vertical');
    expect(paths).not.toContain('/downloads');
  });

  it('builds sanitized Sanity seed documents without local fallback keys and with testimonial reference', async () => {
    const {buildSeedDocuments} = await import('../../scripts/seed-sanity');
    const docs = buildSeedDocuments();
    const home = docs.find((d) => d._id === 'homePage');
    const testimonial = docs.find((d) => d._id === 'testimonial-home');
    expect(home).toBeTruthy();
    expect(testimonial).toBeTruthy();
    expect(home?.featuredTestimonial).toEqual({
      _type: 'reference',
      _ref: 'testimonial-home',
    });

    const serialized = JSON.stringify(docs);
    expect(serialized).not.toContain('"fallbackKey"');
    expect(serialized).not.toContain('"fallbackInitials"');
    expect(serialized).not.toContain('"sanityImage"');
    expect(docs.some((d) => d._type === 'demoLead')).toBe(false);
  });
});
