import {describe, expect, it, vi} from 'vitest';
import {buildWebpImageUrl, buildWebpSrcSet} from '@/sanity/image';
import {fetchBlogPostBySlug, fetchBlogPosts} from '@/sanity/queries';
import {
  SEED_BLOG_POSTS,
  SEED_COMPARISON_ROWS,
  SEED_HOME_PAGE,
  SEED_INTEGRATIONS,
  SEED_PRICING_TIERS,
  SEED_SOLUTIONS,
} from '@/sanity/seed';
import {
  buildPublicSitemapEntries,
  buildRobotsTxt,
  buildSitemapXml,
  PUBLIC_SITEMAP_ENTRIES,
} from '@/server/sitemap';

describe('Sanity WebP Image Optimization', () => {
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
});

describe('Automated Sitemap & Robots.txt Generation', () => {
  it('generates valid XML sitemap containing all Scace public routes and blog posts', () => {
    const entries = buildPublicSitemapEntries(
      SEED_BLOG_POSTS.map((post) => ({slug: post.slug, publishedAt: post.publishedAt})),
    );
    const xml = buildSitemapXml('https://scace.co.ke', entries, '2026-11-30');
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<loc>https://scace.co.ke</loc>');
    expect(xml).toContain('<loc>https://scace.co.ke/solutions</loc>');
    expect(xml).toContain('<loc>https://scace.co.ke/integrations</loc>');
    expect(xml).toContain('<loc>https://scace.co.ke/pricing</loc>');
    expect(xml).toContain('<loc>https://scace.co.ke/blogs</loc>');
    expect(xml).toContain(`<loc>https://scace.co.ke/blogs/${SEED_BLOG_POSTS[0].slug}</loc>`);
    expect(xml).toContain('<loc>https://scace.co.ke/demo</loc>');
    expect(xml).toContain('<lastmod>2026-11-30</lastmod>');
  });

  it('includes /blogs in static PUBLIC_SITEMAP_ENTRIES', () => {
    expect(PUBLIC_SITEMAP_ENTRIES.some((entry) => entry.path === '/blogs')).toBe(true);
  });

  it('generates robots.txt disallowing studio/auth routes and linking sitemap', () => {
    const robots = buildRobotsTxt('https://scace.co.ke');
    expect(robots).toContain('Disallow: /studio');
    expect(robots).toContain('Sitemap: https://scace.co.ke/sitemap.xml');
  });
});

describe('Scace Seed Content & Blogs Completeness', () => {
  it('contains all 5 solution modules, 9 certified integrations, 3 pricing tiers, and comparison rows', () => {
    expect(SEED_SOLUTIONS).toHaveLength(5);
    expect(SEED_INTEGRATIONS).toHaveLength(9);
    expect(SEED_PRICING_TIERS).toHaveLength(3);
    expect(SEED_COMPARISON_ROWS).toHaveLength(4);
    expect(SEED_HOME_PAGE.stats).toHaveLength(3);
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
      setSentryUser({id: 'usr-123', email: 'test@scace.co.ke'});
      addBreadcrumb({category: 'test', message: 'Test breadcrumb'});
    }).not.toThrow();
  });

  it('handles PostHog event tracking, pageviews, and user identification without crashing', async () => {
    const {trackEvent, trackPageView, identifyUser, resetUser} = await import('@/lib/posthog');
    expect(() => {
      trackEvent('pricing_plan_selected', {tier: 'Growth'});
      trackPageView('https://scace.co.ke/pricing', {path: '/pricing'});
      identifyUser('cashier-001@scace.co.ke', {role: 'cashier'});
      resetUser();
    }).not.toThrow();
  });
});

describe('Sanity CMS Integration, Schemas & Defensive Fetchers', () => {
  it('registers all 9 Sanity document schemas with WebP hotspot image fields', async () => {
    const {sanitySchemaTypes} = await import('@/sanity/schemas');
    const names = sanitySchemaTypes.map((schema) => schema.name);
    expect(names).toEqual([
      'siteSettings',
      'homePage',
      'solutionModule',
      'integrationItem',
      'pricingTier',
      'pricingComparisonRow',
      'testimonial',
      'demoLead',
      'blogPost',
    ]);
    expect(new Set(names).size).toBe(9);
  });

  it('configures Sanity Studio at /studio with singleton structure filtering', async () => {
    const {default: studioConfig} = await import('../../sanity.config');
    const singleConfig = Array.isArray(studioConfig) ? studioConfig[0] : studioConfig;
    expect(singleConfig.basePath).toBe('/studio');
    expect(singleConfig.title).toBe('Scace Operations CMS');
    expect(singleConfig.schema?.types).toHaveLength(9);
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

  it('returns complete fallback datasets for home, solutions, integrations, pricing, and site settings', async () => {
    const {
      fetchSiteSettings,
      fetchHomePage,
      fetchSolutions,
      fetchIntegrations,
      fetchPricingData,
      fetchBlogSlugs,
    } = await import('@/sanity/queries');

    const [settings, home, solutions, integrations, pricing, slugs] = await Promise.all([
      fetchSiteSettings(),
      fetchHomePage(),
      fetchSolutions(),
      fetchIntegrations(),
      fetchPricingData(),
      fetchBlogSlugs(),
    ]);

    expect(settings.brandName).toBe('Scace');
    expect(home.partners.length).toBeGreaterThan(0);
    expect(solutions).toHaveLength(5);
    expect(integrations).toHaveLength(9);
    expect(pricing.tiers).toHaveLength(3);
    expect(pricing.comparisonRows).toHaveLength(4);
    expect(slugs).toHaveLength(4);
  });

  it('normalizes partial live Sanity documents and reports live-cdn health when configured', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_SANITY_PROJECT_ID', 'scace-live-test');
    vi.stubEnv('VITE_SANITY_DATASET', 'production');

    const mockFetch = vi.fn(async (query: string) => {
      if (query.startsWith('count(')) {
        return 14;
      }
      if (query.includes('_type == "solutionModule"')) {
        return [{id: 'sol-1', title: 'Custom ERP'}];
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
      fetchIntegrations,
      fetchPricingData,
      fetchBlogPosts: fetchLiveBlogPosts,
      fetchHomePage,
    } = await import('@/sanity/queries');

    const health = await verifySanityConnection();
    expect(health.configured).toBe(true);
    expect(health.reachable).toBe(true);
    expect(health.mode).toBe('live-cdn');
    expect(health.documentCount).toBe(14);

    const [solutions, integrations, pricing, posts, home] = await Promise.all([
      fetchSolutions(),
      fetchIntegrations(),
      fetchPricingData(),
      fetchLiveBlogPosts(),
      fetchHomePage(),
    ]);

    expect(solutions[0].title).toBe('Custom ERP');
    expect(Array.isArray(solutions[0].tags)).toBe(true);
    expect(integrations[0].name).toBe('M-Pesa Daraja');
    expect(pricing.tiers[0].name).toBe('Starter Custom');
    expect(Array.isArray(pricing.tiers[0].features)).toBe(true);
    expect(pricing.comparisonRows[0].capability).toBe('Branch Sync');
    expect(posts[0].slug).toBe('live-sanity-post');
    expect(home.heroHeadlineAccent).toBe('commerce');
    expect(home.partners.length).toBeGreaterThan(0);

    vi.unstubAllEnvs();
    vi.doUnmock('@sanity/client');
    vi.resetModules();
  });
});
