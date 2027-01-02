// @vitest-environment jsdom
import {createMemoryHistory, RouterProvider} from '@tanstack/react-router';
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {beforeAll, describe, expect, it, vi} from 'vitest';
import {
  SEED_BLOG_POSTS,
  SEED_COMPARISON_ROWS,
  SEED_HOME_PAGE,
  SEED_INDUSTRIES,
  SEED_INTEGRATIONS,
  SEED_PAGE_SEO,
  SEED_PRICING_TIERS,
  SEED_SITE_SETTINGS,
  SEED_SOLUTIONS,
  SEED_SUITE_DATA,
  SEED_WORKFORCE_PAGE,
} from '@/sanity/seed';
import {FALLBACK_APP_RELEASES} from '@/server/releases';
import {SCACE_LOGO_SRC} from '@/components/ScaceLogo';

vi.mock('@/server/cms.functions', () => ({
  getPublicRuntimeEnvFn: vi.fn(async () => ({
    APP_URL: '',
    VITE_SANITY_PROJECT_ID: '',
    VITE_SANITY_DATASET: 'production',
    VITE_SANITY_API_VERSION: '2025-02-01',
    VITE_SENTRY_DSN: '',
    VITE_POSTHOG_KEY: '',
    VITE_POSTHOG_HOST: 'https://us.i.posthog.com',
  })),
  getLatestAppReleasesFn: vi.fn(async () => FALLBACK_APP_RELEASES),
  getDownloadsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    releases: FALLBACK_APP_RELEASES,
    seo: SEED_PAGE_SEO['/downloads'],
  })),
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
    seo: SEED_PAGE_SEO['/'],
  })),
  getSolutionsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    modules: SEED_SOLUTIONS,
    industries: SEED_INDUSTRIES,
    seo: SEED_PAGE_SEO['/solutions'],
  })),
  getIndustriesPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    industries: SEED_INDUSTRIES,
    seo: SEED_PAGE_SEO['/industries'],
  })),
  getIndustryPageFn: vi.fn(async ({data}: {data: {slug: string}}) => {
    const industry = SEED_INDUSTRIES.find((item) => item.slug === data.slug) ?? null;
    const otherIndustries = SEED_INDUSTRIES.filter((item) => item.slug !== data.slug);
    return {
      settings: SEED_SITE_SETTINGS,
      industry,
      otherIndustries,
    };
  }),
  getIntegrationsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    integrations: SEED_INTEGRATIONS,
    seo: SEED_PAGE_SEO['/integrations'],
  })),
  getPricingPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    tiers: SEED_PRICING_TIERS,
    comparisonRows: SEED_COMPARISON_ROWS,
    seo: SEED_PAGE_SEO['/pricing'],
  })),
  getSuiteDataFn: vi.fn(async (input?: {data?: {routePath?: string}}) => ({
    settings: SEED_SITE_SETTINGS,
    suite: SEED_SUITE_DATA,
    seo: input?.data?.routePath ? (SEED_PAGE_SEO[input.data.routePath] ?? null) : null,
    releases: FALLBACK_APP_RELEASES,
  })),
  getWorkforcePageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    suite: SEED_SUITE_DATA,
    workforce: SEED_WORKFORCE_PAGE,
    seo: SEED_PAGE_SEO['/workforce'],
    releases: FALLBACK_APP_RELEASES,
  })),
  getDemoPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    seo: SEED_PAGE_SEO['/demo'],
  })),
  getBlogsPageFn: vi.fn(async () => ({
    settings: SEED_SITE_SETTINGS,
    posts: SEED_BLOG_POSTS,
    seo: SEED_PAGE_SEO['/blogs'],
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

describe('Client Router, Solutions Redesign, Industries & Sentry Mounting', () => {
  it('mounts RouterProvider across landing, solutions, industries, pos, production, demo, and studio cleanly', async () => {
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
    expect(container.textContent).toContain('Live Multi-Branch Snapshot');
    expect(container.textContent).not.toContain('Something interrupted this view');

    // Verify header auth links route to external auth.scace.io/sign-in and /sign-up
    const loginHref = container.querySelector('a[href="https://auth.scace.io/sign-in"]');
    const signupHref = container.querySelector('a[href="https://auth.scace.io/sign-up"]');
    expect(loginHref).toBeTruthy();
    expect(signupHref).toBeTruthy();
    expect(container.querySelector('a[href="/studio"]')).toBeNull();
    expect(container.textContent).not.toContain('Sanity Studio CMS');
    expect(container.textContent).not.toContain('CMS Studio');

    // Verify mobile navigation renders as a fixed overlay drawer on toggle
    const mobileMenuBtn = container.querySelector('button[aria-label="Open navigation menu"]');
    expect(mobileMenuBtn).toBeTruthy();
    await act(async () => {
      (mobileMenuBtn as HTMLButtonElement | null)?.click();
    });
    const overlay = container.querySelector('[data-testid="mobile-nav-overlay"]');
    expect(overlay).toBeTruthy();
    expect(overlay?.className).toContain('fixed inset-0');
    const closeMenuBtn = overlay?.querySelector('button[aria-label="Close navigation menu"]');
    await act(async () => {
      (closeMenuBtn as HTMLButtonElement | null)?.click();
    });

    const westlandsTab = Array.from(container.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Westlands'),
    );
    expect(westlandsTab).toBeTruthy();
    await act(async () => {
      westlandsTab?.click();
    });
    expect(container.textContent).toContain('Restock Due');

    const marButton = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'Mar',
    );
    expect(marButton).toBeTruthy();
    await act(async () => {
      marButton?.click();
    });
    expect(container.textContent).toContain('Selected: Mar Ledger');

    const posSuiteTab = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'POS & Alerts',
    );
    expect(posSuiteTab).toBeTruthy();
    await act(async () => {
      posSuiteTab?.click();
    });
    expect(posSuiteTab?.getAttribute('aria-selected')).toBe('true');

    const posSwitch = container.querySelector('button[role="switch"]');
    expect(posSwitch).toBeTruthy();
    const initialChecked = posSwitch?.getAttribute('aria-checked');
    await act(async () => {
      (posSwitch as HTMLButtonElement | null)?.click();
    });
    expect(posSwitch?.getAttribute('aria-checked')).not.toBe(initialChecked);

    const paymentsFilter = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'Payments & Tax',
    );
    expect(paymentsFilter).toBeTruthy();
    await act(async () => {
      paymentsFilter?.click();
    });
    expect(container.textContent).toContain('M-Pesa');

    // Verify Redesigned Solutions page has Core Ledger Foundation + 6 Options (and NOT Scace ERP option)
    await act(async () => {
      await router.navigate({to: '/solutions'});
    });
    expect(container.textContent).toContain('Core Scace Operations Ledger');
    expect(container.textContent).toContain('CONFIGURABLE SCACE OPTIONS (6)');
    expect(container.textContent).not.toContain('01 · Scace ERP');

    const peopleFilter = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'People & Compliance',
    );
    expect(peopleFilter).toBeTruthy();
    await act(async () => {
      peopleFilter?.click();
    });
    expect(container.textContent).toContain('CONFIGURABLE SCACE OPTIONS (2)');

    // Verify Industries Hub and Bakery / Restaurant Industry Pages
    await act(async () => {
      await router.navigate({to: '/industries'});
    });
    expect(container.textContent).toContain('SCACE INDUSTRY PLAYBOOKS');
    expect(container.textContent).toContain('Bakeries & Patisseries');

    await act(async () => {
      await router.navigate({to: '/industries/$slug', params: {slug: 'bakery'}});
    });
    expect(container.textContent).toContain('Bake at dawn, transfer hot trays');
    expect(container.textContent).toContain('Commissary Mixing & Deck Oven Release');

    await act(async () => {
      await router.navigate({to: '/industries/$slug', params: {slug: 'restaurant'}});
    });
    expect(container.textContent).toContain('Sync table orders, kitchen prep depletion');

    await act(async () => {
      await router.navigate({to: '/pricing'});
    });
    expect(container.textContent).toContain('Starter');
    expect(container.textContent).not.toContain('Something interrupted this view');

    for (const routeTarget of ['/integrations', '/blogs', '/erp', '/demo']) {
      await act(async () => {
        await router.navigate({to: routeTarget});
      });
      expect(container.textContent).toContain('Scace');
      expect(container.textContent).not.toContain('Something interrupted this view');
    }

    await act(async () => {
      await router.navigate({to: '/pos'});
    });
    expect(container.textContent).toContain('End three-hour till audits');
    expect(container.textContent).toContain('Preloaded Cart');
    expect(container.textContent).toContain('Empty Cart');

    const posIframe = container.querySelector('iframe[title="Scace POS Interactive Demo"]');
    expect(posIframe).toBeTruthy();
    expect(posIframe?.getAttribute('src')).toBe(
      '/pos-demo/index.html?demo=true&embedded=true',
    );

    const emptyCartBtn = Array.from(container.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'Empty Cart',
    );
    expect(emptyCartBtn).toBeTruthy();
    await act(async () => {
      emptyCartBtn?.click();
    });
    const updatedIframe = container.querySelector('iframe[title="Scace POS Interactive Demo"]');
    expect(updatedIframe?.getAttribute('src')).toBe(
      '/pos-demo/index.html?demo=true&embedded=true&scenario=empty',
    );

    await act(async () => {
      await router.navigate({to: '/production'});
    });
    expect(container.textContent).toContain('Protect factory margins with');
    expect(container.textContent).toContain('BOM Ingredient Deduction');

    const approveQcBtn = Array.from(container.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Approve Batch QC'),
    );
    expect(approveQcBtn).toBeTruthy();
    await act(async () => {
      approveQcBtn?.click();
    });
    expect(container.textContent).toContain('Batch QC Approved · Released to ERP Inventory');

    await act(async () => {
      await router.navigate({to: '/workforce'});
    });
    expect(container.textContent).toContain('Keep every branch shift,');
    expect(container.textContent).toContain('Branch-Geofenced Biometric Clock-Ins');
    expect(container.textContent).toContain('Amina Wanjiku');

    const tasksTab = Array.from(container.querySelectorAll('button[role="tab"]')).find((btn) =>
      btn.textContent?.includes('Tasks'),
    );
    expect(tasksTab).toBeTruthy();
    await act(async () => {
      (tasksTab as HTMLButtonElement | null)?.click();
    });
    expect(container.textContent).toContain('Morning Floor Checklist');

    const approveSwapBtn = Array.from(container.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Approve Shift Swap'),
    );
    expect(approveSwapBtn).toBeTruthy();
    await act(async () => {
      approveSwapBtn?.click();
    });

    await act(async () => {
      await router.navigate({to: '/downloads'});
    });
    expect(container.textContent).toContain('Scace Android App');
    expect(container.textContent).toContain('Scace POS Desktop App');
    expect(
      container.querySelector('a[href="/api/downloads/v1.2.4/scace-v1.2.4.apk"]'),
    ).toBeTruthy();
    expect(container.querySelector('a[href*="github.com"]')).toBeNull();

    const macTab = Array.from(container.querySelectorAll('button[role="tab"]')).find((btn) =>
      btn.textContent?.includes('macOS'),
    );
    expect(macTab).toBeTruthy();
    await act(async () => {
      (macTab as HTMLButtonElement | null)?.click();
    });
    expect(container.textContent).toContain('macOS Universal (.dmg)');

    await act(async () => {
      await router.navigate({to: '/privacy'});
    });
    expect(container.textContent).toContain('Privacy Policy for Scace Web, POS & Android App');
    expect(container.textContent).toContain('Scace Android App Permissions & Device Data');
    expect(container.textContent).toContain('How to Request Account or Data Deletion');
    expect(container.querySelector(`img[src="${SCACE_LOGO_SRC}"]`)).toBeTruthy();
    expect(container.querySelector('a[href="/privacy"]')).toBeTruthy();
    expect(container.textContent).not.toContain('Something interrupted this view');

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

  it('SmartLink renders internal paths, safe external https links with rel="noopener noreferrer", and null for unsafe hrefs', async () => {
    const {SmartLink} = await import('@/components/SmartLink');
    const {createRootRoute, createRouter} = await import('@tanstack/react-router');
    const rootRoute = createRootRoute({
      component: () => (
        <div>
          <SmartLink href="/pricing">Pricing Link</SmartLink>
          <SmartLink href="https://auth.scace.io/sign-up" openExternalInNewTab>
            External Trial
          </SmartLink>
          <SmartLink href="javascript:alert(1)">Unsafe JS</SmartLink>
          <SmartLink href="">Blank Link</SmartLink>
        </div>
      ),
    });
    const testRouter = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({initialEntries: ['/']}),
    });
    await testRouter.load();

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<RouterProvider router={testRouter} />);
    });

    const internal = container.querySelector('a[href="/pricing"]');
    const external = container.querySelector('a[href="https://auth.scace.io/sign-up"]');
    expect(internal).toBeTruthy();
    expect(internal?.textContent).toBe('Pricing Link');
    expect(external).toBeTruthy();
    expect(external?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(external?.getAttribute('target')).toBe('_blank');
    expect(container.textContent).not.toContain('Unsafe JS');
    expect(container.textContent).not.toContain('Blank Link');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
