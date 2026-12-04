// @vitest-environment jsdom
import {createMemoryHistory, RouterProvider} from '@tanstack/react-router';
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {beforeAll, describe, expect, it, vi} from 'vitest';
import {
  SEED_BLOG_POSTS,
  SEED_COMPARISON_ROWS,
  SEED_HOME_PAGE,
  SEED_INTEGRATIONS,
  SEED_PRICING_TIERS,
  SEED_SITE_SETTINGS,
  SEED_SOLUTIONS,
  SEED_SUITE_DATA,
} from '@/sanity/seed';

vi.mock('@/server/cms.functions', () => ({
  getSiteSettingsFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    sanityConnected: false,
  })),
  getSanityHealthFn: vi.fn(async () => ({
    configured: false,
    reachable: false,
    dataset: 'production',
    apiVersion: '2025-02-01',
    documentCount: 0,
    mode: 'seed-fallback' as const,
  })),
  getHomePageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    home: SEED_HOME_PAGE,
  })),
  getSolutionsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    modules: SEED_SOLUTIONS,
  })),
  getIntegrationsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    integrations: SEED_INTEGRATIONS,
  })),
  getPricingPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    tiers: SEED_PRICING_TIERS,
    comparisonRows: SEED_COMPARISON_ROWS,
  })),
  getSuiteDataFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    suite: SEED_SUITE_DATA,
  })),
  getBlogsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    posts: SEED_BLOG_POSTS,
  })),
  getBlogPostPageFn: vi.fn(async ({data}: {data: {slug: string}}) => {
    const post = SEED_BLOG_POSTS.find((item) => item.slug === data.slug) ?? null;
    const relatedPosts = SEED_BLOG_POSTS.filter((item) => item.slug !== data.slug).slice(0, 2);
    return {
      settings: SEED_SITE_SETTINGS,
      post,
      relatedPosts,
    };
  }),
  submitDemoLeadFn: vi.fn(async () => ({
    ok: true as const,
    persistedToSanity: false,
    leadId: 'test-lead',
    submittedAt: '2026-12-01T00:00:00.000Z',
  })),
}));

beforeAll(() => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    globalThis.IntersectionObserver = class IntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = '';
      thresholds = [];
    } as unknown as typeof IntersectionObserver;
  }
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof window.matchMedia !== 'function') {
    window.matchMedia = () =>
      ({
        matches: false,
        media: '',
        onchange: null,
        addListener() {},
        removeListener() {},
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() {
          return false;
        },
      }) as MediaQueryList;
  }
});

describe('Client Router, Motion & Sentry Context Mounting', () => {
  it('mounts RouterProvider on / and /pricing with MotionConfig, Sentry ErrorBoundary, and SiteLayout without useContext errors', async () => {
    const {getRouter} = await import('@/router');
    const router = getRouter();
    router.update({
      history: createMemoryHistory({initialEntries: ['/']}),
    });
    await router.load();

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<RouterProvider router={router} />);
    });

    expect(container.textContent).toContain('Scace');
    expect(container.textContent).not.toContain('Something interrupted this view');

    await act(async () => {
      await router.navigate({to: '/pricing'});
    });

    expect(container.textContent).toContain('Starter');
    expect(container.textContent).not.toContain('Something interrupted this view');

    for (const routeTarget of ['/solutions', '/integrations', '/blogs', '/erp', '/pos', '/demo']) {
      await act(async () => {
        await router.navigate({to: routeTarget});
      });
      expect(container.textContent).toContain('Scace');
      expect(container.textContent).not.toContain('Something interrupted this view');
    }

    await act(async () => {
      await router.navigate({to: '/studio/$', params: {_splat: ''}});
    });
    expect(container.textContent).toContain('SANITY STUDIO');
    expect(container.textContent).not.toContain('Something interrupted this view');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
