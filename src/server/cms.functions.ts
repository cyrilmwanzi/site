import {createServerFn} from '@tanstack/react-start';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {getServerPublicRuntimeEnv} from '@/lib/runtime-env';
import {captureException} from '@/lib/sentry';
import {getSanityWriteClient, verifySanityConnection} from '@/sanity/client';
import {isSanityConfigured} from '@/sanity/env';
import {
  fetchBlogPostBySlug,
  fetchBlogPosts,
  fetchBlogsPage,
  fetchDemoPage,
  fetchDownloadsPage,
  fetchErpPage,
  fetchHomePage,
  fetchIndustries,
  fetchIndustriesPage,
  fetchIndustryBySlug,
  fetchIntegrations,
  fetchIntegrationsPage,
  fetchPageSeo,
  fetchPosPage,
  fetchPricingData,
  fetchPricingPage,
  fetchProductionPage,
  fetchSiteSettings,
  fetchSolutions,
  fetchSolutionsPage,
  fetchSuiteOperationalData,
  fetchWorkforcePage,
} from '@/sanity/queries';
import {fetchLatestAppReleases} from '@/server/releases';

export const getPublicRuntimeEnvFn = createServerFn({method: 'GET'}).handler(async () => {
  return getServerPublicRuntimeEnv();
});

export const getLatestAppReleasesFn = createServerFn({method: 'GET'}).handler(async () => {
  return fetchLatestAppReleases();
});

export const getDownloadsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, releases, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchDownloadsPage(),
    fetchLatestAppReleases(),
    fetchPageSeo('/downloads'),
  ]);
  return {settings, page, releases, seo};
});

export const getSiteSettingsFn = createServerFn({method: 'GET'}).handler(async () => {
  return {
    settings: await fetchSiteSettings(),
    sanityConnected: isSanityConfigured(),
  };
});

export const getSanityHealthFn = createServerFn({method: 'GET'}).handler(async () => {
  return verifySanityConnection();
});

export const getHomePageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, home, industries, pricing, suite, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchHomePage(),
    fetchIndustries(),
    fetchPricingData(),
    fetchSuiteOperationalData(),
    fetchPageSeo('/'),
  ]);
  return {settings, home, industries, pricingTiers: pricing.tiers, suite, seo};
});

export const getSolutionsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, modules, industries, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchSolutionsPage(),
    fetchSolutions(),
    fetchIndustries(),
    fetchPageSeo('/solutions'),
  ]);
  return {settings, page, modules, industries, seo};
});

export const getIndustriesPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, industries, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchIndustriesPage(),
    fetchIndustries(),
    fetchPageSeo('/industries'),
  ]);
  return {settings, page, industries, seo};
});

const industrySlugSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export const getIndustryPageFn = createServerFn({method: 'GET'})
  .validator((input: unknown) => industrySlugSchema.parse(input))
  .handler(async ({data}) => {
    const [settings, page, industry, allIndustries, pricing] = await Promise.all([
      fetchSiteSettings(),
      fetchIndustriesPage(),
      fetchIndustryBySlug(data.slug),
      fetchIndustries(),
      fetchPricingData(),
    ]);
    const otherIndustries = allIndustries.filter((item) => item.slug !== data.slug);
    return {settings, page, industry, otherIndustries, pricingTiers: pricing.tiers};
  });

export const getIntegrationsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, integrations, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchIntegrationsPage(),
    fetchIntegrations(),
    fetchPageSeo('/integrations'),
  ]);
  return {settings, page, integrations, seo};
});

export const getPricingPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, pricing, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchPricingPage(),
    fetchPricingData(),
    fetchPageSeo('/pricing'),
  ]);
  return {settings, page, ...pricing, seo};
});

const suiteRouteSchema = z
  .object({
    routePath: z.string().trim().optional(),
  })
  .optional();

export const getSuiteDataFn = createServerFn({method: 'GET'})
  .validator((input: unknown) => suiteRouteSchema.parse(input))
  .handler(async ({data}) => {
    const routePath = data?.routePath;
    const [settings, suite, seo, releases, erpPage, posPage, productionPage] = await Promise.all([
      fetchSiteSettings(),
      fetchSuiteOperationalData(),
      routePath ? fetchPageSeo(routePath) : Promise.resolve(null),
      fetchLatestAppReleases(),
      routePath === '/erp' ? fetchErpPage() : Promise.resolve(null),
      routePath === '/pos' ? fetchPosPage() : Promise.resolve(null),
      routePath === '/production' ? fetchProductionPage() : Promise.resolve(null),
    ]);
    return {settings, suite, seo, releases, erpPage, posPage, productionPage};
  });

export const getWorkforcePageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, suite, workforce, seo, releases] = await Promise.all([
    fetchSiteSettings(),
    fetchSuiteOperationalData(),
    fetchWorkforcePage(),
    fetchPageSeo('/workforce'),
    fetchLatestAppReleases(),
  ]);
  return {settings, suite, workforce, seo, releases};
});

export const getDemoPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchDemoPage(),
    fetchPageSeo('/demo'),
  ]);
  return {settings, page, seo};
});

export const getBlogsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, page, posts, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchBlogsPage(),
    fetchBlogPosts(),
    fetchPageSeo('/blogs'),
  ]);
  return {settings, page, posts, seo};
});

const blogSlugSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export const getBlogPostPageFn = createServerFn({method: 'GET'})
  .validator((input: unknown) => blogSlugSchema.parse(input))
  .handler(async ({data}) => {
    const [settings, page, post, allPosts] = await Promise.all([
      fetchSiteSettings(),
      fetchBlogsPage(),
      fetchBlogPostBySlug(data.slug),
      fetchBlogPosts(),
    ]);
    const relatedPosts = allPosts.filter((item) => item.slug !== data.slug).slice(0, 2);
    return {settings, page, post, relatedPosts};
  });

const demoLeadSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.'),
  workEmail: z.string().trim().email('Please enter a valid work email address.'),
  companyName: z.string().trim().min(2, 'Please enter your company name.'),
  branchCount: z.string().trim().min(1),
  industryFocus: z.string().trim().optional(),
  selectedModules: z.array(z.string().trim()).min(1, 'Select at least one Scace option.'),
});

/**
 * Pure helper to build a private Sanity demoLead document using the dotted ID
 * prefix (`demoLead.<uuid>`) so leads cannot be read anonymously on a public dataset.
 */
export function buildDemoLeadDocument(
  data: z.infer<typeof demoLeadSchema>,
  submittedAt = new Date().toISOString(),
  id = randomUUID(),
) {
  return {
    _id: `demoLead.${id}`,
    _type: 'demoLead' as const,
    fullName: data.fullName,
    workEmail: data.workEmail,
    companyName: data.companyName,
    branchCount: data.branchCount,
    industryFocus: data.industryFocus || undefined,
    selectedModules: data.selectedModules,
    submittedAt,
  };
}

export const submitDemoLeadFn = createServerFn({method: 'POST'})
  .validator((input: unknown) => demoLeadSchema.parse(input))
  .handler(async ({data}) => {
    const submittedAt = new Date().toISOString();
    const writeClient = getSanityWriteClient();

    if (!writeClient) {
      return {
        ok: false as const,
        persistedToSanity: false as const,
        error:
          'Demo submissions are temporarily unavailable because CMS write credentials are not configured. Please email info@scace.io.',
      };
    }

    try {
      const created = await writeClient.create(buildDemoLeadDocument(data, submittedAt));
      return {
        ok: true as const,
        persistedToSanity: true as const,
        leadId: created._id,
        submittedAt,
      };
    } catch (err) {
      captureException(err, {scope: 'Sanity demoLead write'});
      // eslint-disable-next-line no-console
      console.error('Sanity demoLead write failed:', err);
      return {
        ok: false as const,
        persistedToSanity: false as const,
        error:
          'We could not save your demo request right now. Please try again shortly or email info@scace.io.',
      };
    }
  });
