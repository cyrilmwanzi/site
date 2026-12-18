import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {getServerPublicRuntimeEnv} from '@/lib/runtime-env';
import {captureException} from '@/lib/sentry';
import {getSanityWriteClient, verifySanityConnection} from '@/sanity/client';
import {isSanityConfigured} from '@/sanity/env';
import {
  fetchBlogPostBySlug,
  fetchBlogPosts,
  fetchHomePage,
  fetchIndustries,
  fetchIndustryBySlug,
  fetchIntegrations,
  fetchPageSeo,
  fetchPricingData,
  fetchSiteSettings,
  fetchSolutions,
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
  const [settings, releases, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchLatestAppReleases(),
    fetchPageSeo('/downloads'),
  ]);
  return {settings, releases, seo};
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
  const [settings, home, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchHomePage(),
    fetchPageSeo('/'),
  ]);
  return {settings, home, seo};
});

export const getSolutionsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, modules, industries, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchSolutions(),
    fetchIndustries(),
    fetchPageSeo('/solutions'),
  ]);
  return {settings, modules, industries, seo};
});

export const getIndustriesPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, industries, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchIndustries(),
    fetchPageSeo('/industries'),
  ]);
  return {settings, industries, seo};
});

const industrySlugSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export const getIndustryPageFn = createServerFn({method: 'GET'})
  .validator((input: unknown) => industrySlugSchema.parse(input))
  .handler(async ({data}) => {
    const [settings, industry, allIndustries] = await Promise.all([
      fetchSiteSettings(),
      fetchIndustryBySlug(data.slug),
      fetchIndustries(),
    ]);
    const otherIndustries = allIndustries.filter((item) => item.slug !== data.slug);
    return {settings, industry, otherIndustries};
  });

export const getIntegrationsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, integrations, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchIntegrations(),
    fetchPageSeo('/integrations'),
  ]);
  return {settings, integrations, seo};
});

export const getPricingPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, pricing, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchPricingData(),
    fetchPageSeo('/pricing'),
  ]);
  return {settings, ...pricing, seo};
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
    const [settings, suite, seo, releases] = await Promise.all([
      fetchSiteSettings(),
      fetchSuiteOperationalData(),
      routePath ? fetchPageSeo(routePath) : Promise.resolve(null),
      fetchLatestAppReleases(),
    ]);
    return {settings, suite, seo, releases};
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
  const [settings, seo] = await Promise.all([fetchSiteSettings(), fetchPageSeo('/demo')]);
  return {settings, seo};
});

export const getBlogsPageFn = createServerFn({method: 'GET'}).handler(async () => {
  const [settings, posts, seo] = await Promise.all([
    fetchSiteSettings(),
    fetchBlogPosts(),
    fetchPageSeo('/blogs'),
  ]);
  return {settings, posts, seo};
});

const blogSlugSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export const getBlogPostPageFn = createServerFn({method: 'GET'})
  .validator((input: unknown) => blogSlugSchema.parse(input))
  .handler(async ({data}) => {
    const [settings, post, allPosts] = await Promise.all([
      fetchSiteSettings(),
      fetchBlogPostBySlug(data.slug),
      fetchBlogPosts(),
    ]);
    const relatedPosts = allPosts.filter((item) => item.slug !== data.slug).slice(0, 2);
    return {settings, post, relatedPosts};
  });

const demoLeadSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.'),
  workEmail: z.string().trim().email('Please enter a valid work email address.'),
  companyName: z.string().trim().min(2, 'Please enter your company name.'),
  branchCount: z.string().trim().min(1),
  industryFocus: z.string().trim().optional(),
  selectedModules: z.array(z.string().trim()).min(1, 'Select at least one Scace option.'),
});

export const submitDemoLeadFn = createServerFn({method: 'POST'})
  .validator((input: unknown) => demoLeadSchema.parse(input))
  .handler(async ({data}) => {
    const submittedAt = new Date().toISOString();
    const writeClient = getSanityWriteClient();

    if (writeClient) {
      try {
        const created = await writeClient.create({
          _type: 'demoLead',
          fullName: data.fullName,
          workEmail: data.workEmail,
          companyName: data.companyName,
          branchCount: data.branchCount,
          industryFocus: data.industryFocus || undefined,
          selectedModules: data.selectedModules,
          submittedAt,
        });
        return {
          ok: true as const,
          persistedToSanity: true,
          leadId: created._id,
          submittedAt,
        };
      } catch (err) {
        captureException(err, {scope: 'Sanity demoLead write'});
        // eslint-disable-next-line no-console
        console.error('Sanity demoLead write failed:', err);
      }
    }

    return {
      ok: true as const,
      persistedToSanity: false,
      leadId: `local-${Date.now()}`,
      submittedAt,
    };
  });
