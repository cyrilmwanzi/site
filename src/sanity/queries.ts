import type {
  AlertChannelItem,
  BlogCategory,
  BlogPostItem,
  BlogSectionItem,
  BlogsPageData,
  ComparisonRowItem,
  DemoPageData,
  DownloadsPageData,
  ErpPageData,
  FloatingAvatarItem,
  FloorActivityItem,
  HomePageData,
  IndustriesPageData,
  IndustryPainSolution,
  IndustryProfileItem,
  IndustryWorkflowStep,
  IntegrationItem,
  IntegrationsPageData,
  MediaSource,
  PageSeoDocument,
  PosPageData,
  PricingPageData,
  PricingTierItem,
  ProductionPageData,
  RevenueMonthPoint,
  SanityImageAsset,
  SanitySeoFields,
  SiteSettingsData,
  SolutionCategory,
  SolutionModuleItem,
  SolutionsPageData,
  SuiteOperationalData,
  WorkforceChecklistPreview,
  WorkforceFeatureCard,
  WorkforcePageData,
} from '@/lib/types';
import {getSanityReadClient} from './client';
import {mergeWithSeed, pickArray, pickString} from './merge';
import {
  SEED_BLOGS_PAGE,
  SEED_BLOG_POSTS,
  SEED_COMPARISON_ROWS,
  SEED_DEMO_PAGE,
  SEED_DOWNLOADS_PAGE,
  SEED_ERP_PAGE,
  SEED_HOME_PAGE,
  SEED_INDUSTRIES,
  SEED_INDUSTRIES_PAGE,
  SEED_INTEGRATIONS,
  SEED_INTEGRATIONS_PAGE,
  SEED_PAGE_SEO,
  SEED_POS_PAGE,
  SEED_PRICING_PAGE,
  SEED_PRICING_TIERS,
  SEED_PRODUCTION_PAGE,
  SEED_SITE_SETTINGS,
  SEED_SOLUTIONS,
  SEED_SOLUTIONS_PAGE,
  SEED_SUITE_DATA,
  SEED_WORKFORCE_PAGE,
} from './seed';

const SEO_PROJECTION = `{
  metaTitle,
  metaDescription,
  focusKeywords,
  ogImage,
  canonicalPath,
  noIndex
}`;

const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  brandName,
  contactEmail,
  contactPhone,
  regionsLabel,
  copyrightText,
  siteUrl,
  twitterHandle,
  defaultSeoTitle,
  defaultSeoDescription,
  defaultOgImage,
  mainNav,
  mobileExtraNav,
  headerSecondaryCta,
  headerPrimaryCta,
  footerColumns,
  compactFooterLinks,
  socialLinks,
  preFooter,
  seoOrganization
}`;

const PAGE_SEO_BY_ROUTE_QUERY = `*[_type == "pageSeo" && routePath == $routePath][0]{
  routePath,
  pageLabel,
  seo ${SEO_PROJECTION}
}`;

const NO_INDEX_PAGE_SEO_QUERY = `*[_type == "pageSeo" && seo.noIndex == true && defined(routePath)]{
  routePath
}`;

const HOME_PAGE_QUERY = `*[_type == "homePage"][0]{
  heroEyebrow,
  heroHeadlinePrefix,
  heroHeadlineAccent,
  heroHeadlineSuffix,
  heroDescription,
  primaryCtaLabel,
  primaryCtaTo,
  secondaryCtaLabel,
  secondaryCtaTo,
  partnerCaption,
  partners,
  avatars,
  suiteSectionNumber,
  suiteEyebrow,
  suiteHeadline,
  suiteDescription,
  suiteTabLabels,
  erpCardTitle,
  erpCardDescription,
  erpBranchLabel,
  erpGrowthBadge,
  erpCtaLabel,
  erpCtaTo,
  erpMonthlyRevenue,
  posCardTitle,
  posCardDescription,
  posCtaLabel,
  posCtaTo,
  posChannels,
  workforceCardTitle,
  workforceCardDescription,
  productionCtaLabel,
  productionCtaTo,
  workforceCtaLabel,
  workforceCtaTo,
  floorFeed,
  opsEyebrow,
  opsHeadline,
  opsDescription,
  pillarModules,
  integrationsSectionNumber,
  integrationsEyebrow,
  integrationsHeadline,
  integrationsDescription,
  integrationFilterLabels,
  integrationsCtaLabel,
  integrationsCtaTo,
  testimonialBadge,
  complianceLine,
  industriesEyebrow,
  industriesHeadline,
  industriesDescription,
  industriesCtaLabel,
  industriesCtaTo,
  industryCardCtaLabel,
  aboutSummary,
  faqHeading,
  faqs,
  showcaseImage,
  stats,
  preFooterHeadlinePrefix,
  preFooterHeadlineAccent,
  preFooterHeadlineSuffix,
  preFooterDescription,
  preFooterPrimaryCtaLabel,
  preFooterPrimaryCtaTo,
  preFooterSecondaryCtaLabel,
  preFooterSecondaryCtaTo,
  hiddenSections,
  seo ${SEO_PROJECTION},
  "testimonial": featuredTestimonial->{
    quote,
    authorName,
    authorRole,
    avatar
  }
}`;

const WORKFORCE_PAGE_QUERY = `*[_type == "workforcePage"][0]{
  heroEyebrow,
  heroHeadlinePrefix,
  heroHeadlineAccent,
  heroHeadlineSuffix,
  heroDescription,
  heroTrustItems,
  primaryCtaLabel,
  primaryCtaTo,
  secondaryCtaLabel,
  secondaryCtaTo,
  androidVersionBadge,
  deviceBranchLabel,
  devicePersonaName,
  devicePersonaRole,
  deviceOfflineNote,
  featuresEyebrow,
  featuresHeadline,
  featuresDescription,
  features,
  floorConsoleEyebrow,
  floorConsoleHeadline,
  floorConsoleDescription,
  checklistTemplates,
  downloadsHeading,
  downloadsDescription,
  proofEyebrow,
  proofQuote,
  proofAuthor,
  proofRole,
  proofAvatar,
  showcaseImage,
  ctaEyebrow,
  ctaHeadline,
  ctaDescription,
  ctaPrimaryLabel,
  ctaPrimaryTo,
  ctaSecondaryLabel,
  ctaSecondaryTo,
  hiddenSections,
  seo ${SEO_PROJECTION}
}`;

const SOLUTIONS_PAGE_QUERY = `*[_type == "solutionsPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const INDUSTRIES_PAGE_QUERY = `*[_type == "industriesPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const INTEGRATIONS_PAGE_QUERY = `*[_type == "integrationsPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const PRICING_PAGE_QUERY = `*[_type == "pricingPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const ERP_PAGE_QUERY = `*[_type == "erpPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const POS_PAGE_QUERY = `*[_type == "posPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const PRODUCTION_PAGE_QUERY = `*[_type == "productionPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const BLOGS_PAGE_QUERY = `*[_type == "blogsPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const DEMO_PAGE_QUERY = `*[_type == "demoPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;
const DOWNLOADS_PAGE_QUERY = `*[_type == "downloadsPage"][0]{
  ...,
  seo ${SEO_PROJECTION}
}`;

const SOLUTIONS_QUERY = `*[_type == "solutionModule"] | order(order asc){
  "id": _id,
  "slug": slug.current,
  code,
  category,
  title,
  description,
  highlights,
  tags,
  metricLabel,
  metricBadge,
  metricValue,
  metricSubtext,
  ctaLabel,
  ctaTo,
  darkAccent,
  compactGroup,
  seo ${SEO_PROJECTION}
}`;

const INDUSTRIES_QUERY = `*[_type == "industryPage"] | order(order asc){
  "id": _id,
  "slug": slug.current,
  name,
  tagline,
  headline,
  summary,
  coverImage,
  heroMetrics,
  recommendedModules,
  painSolutions,
  dailyWorkflow,
  testimonialQuote,
  testimonialAuthor,
  testimonialRole,
  publishedAt,
  seo ${SEO_PROJECTION}
}`;

const INDUSTRY_BY_SLUG_QUERY = `*[_type == "industryPage" && slug.current == $slug][0]{
  "id": _id,
  "slug": slug.current,
  name,
  tagline,
  headline,
  summary,
  coverImage,
  heroMetrics,
  recommendedModules,
  painSolutions,
  dailyWorkflow,
  testimonialQuote,
  testimonialAuthor,
  testimonialRole,
  publishedAt,
  seo ${SEO_PROJECTION}
}`;

const INDUSTRY_SLUGS_QUERY = `*[_type == "industryPage" && defined(slug.current)] | order(order asc){
  "slug": slug.current,
  publishedAt,
  "noIndex": seo.noIndex
}`;

const INTEGRATIONS_QUERY = `*[_type == "integrationItem"] | order(order asc){
  "id": _id,
  name,
  category,
  badgeLabel,
  isNativeBadge,
  description,
  syncCadence,
  iconKey
}`;

const PRICING_TIERS_QUERY = `*[_type == "pricingTier"] | order(order asc){
  "id": _id,
  name,
  monthlyPriceKsh,
  description,
  features,
  ctaLabel,
  ctaTo,
  featured,
  badgeText
}`;

const COMPARISON_ROWS_QUERY = `*[_type == "pricingComparisonRow"] | order(order asc){
  "id": _id,
  capability,
  starter,
  growth,
  enterprise
}`;

const BLOG_POSTS_QUERY = `*[_type == "blogPost"] | order(publishedAt desc){
  "id": _id,
  "slug": slug.current,
  title,
  excerpt,
  category,
  publishedAt,
  readTime,
  featured,
  authorName,
  authorRole,
  authorAvatar,
  coverImage,
  keyTakeaways,
  sections,
  seo ${SEO_PROJECTION},
  seoTitle,
  seoDescription
}`;

const BLOG_POST_BY_SLUG_QUERY = `*[_type == "blogPost" && slug.current == $slug][0]{
  "id": _id,
  "slug": slug.current,
  title,
  excerpt,
  category,
  publishedAt,
  readTime,
  featured,
  authorName,
  authorRole,
  authorAvatar,
  coverImage,
  keyTakeaways,
  sections,
  seo ${SEO_PROJECTION},
  seoTitle,
  seoDescription
}`;

const BLOG_SLUGS_QUERY = `*[_type == "blogPost" && defined(slug.current)] | order(publishedAt desc){
  "slug": slug.current,
  publishedAt,
  "noIndex": seo.noIndex
}`;

interface SanityBlogDoc {
  id?: string;
  slug?: string;
  title?: string;
  excerpt?: string;
  category?: string;
  publishedAt?: string;
  readTime?: string;
  featured?: boolean;
  authorName?: string;
  authorRole?: string;
  authorAvatar?: SanityImageAsset | null;
  coverImage?: SanityImageAsset | null;
  keyTakeaways?: unknown;
  sections?: unknown;
  seo?: SanitySeoFields | null;
  seoTitle?: string;
  seoDescription?: string;
}

interface SanityIndustryDoc {
  id?: string;
  slug?: string;
  name?: string;
  tagline?: string;
  headline?: string;
  summary?: string;
  coverImage?: SanityImageAsset | null;
  heroMetrics?: unknown;
  recommendedModules?: unknown;
  painSolutions?: unknown;
  dailyWorkflow?: unknown;
  testimonialQuote?: string;
  testimonialAuthor?: string;
  testimonialRole?: string;
  publishedAt?: string;
  seo?: SanitySeoFields | null;
}

const VALID_BLOG_CATEGORIES: BlogCategory[] = [
  'Inventory & ERP',
  'POS & M-Pesa',
  'Production',
  'Workforce',
];

const VALID_SOLUTION_CATEGORIES: SolutionCategory[] = [
  'Front-of-House & Retail',
  'Manufacturing & Supply',
  'People & Compliance',
];

function asStringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) {
    return fallback;
  }
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function normalizeSeoFields(
  seo?: SanitySeoFields | null,
  fallback?: SanitySeoFields,
): SanitySeoFields | undefined {
  if (!seo && !fallback) {
    return undefined;
  }
  return {
    metaTitle: seo?.metaTitle || fallback?.metaTitle,
    metaDescription: seo?.metaDescription || fallback?.metaDescription,
    focusKeywords: asStringArray(seo?.focusKeywords, fallback?.focusKeywords ?? []),
    ogImage: seo?.ogImage ?? fallback?.ogImage ?? null,
    canonicalPath: seo?.canonicalPath || fallback?.canonicalPath,
    noIndex: typeof seo?.noIndex === 'boolean' ? seo.noIndex : fallback?.noIndex,
  };
}

function normalizeBlogCategory(value: unknown): BlogCategory {
  if (typeof value === 'string' && VALID_BLOG_CATEGORIES.includes(value as BlogCategory)) {
    return value as BlogCategory;
  }
  return 'Inventory & ERP';
}

function normalizeSolutionCategory(
  value: unknown,
  fallback?: SolutionCategory,
): SolutionCategory | undefined {
  if (typeof value === 'string' && VALID_SOLUTION_CATEGORIES.includes(value as SolutionCategory)) {
    return value as SolutionCategory;
  }
  return fallback;
}

function normalizeBlogSections(value: unknown): BlogSectionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry) => ({
      heading: typeof entry.heading === 'string' ? entry.heading : 'Operational Notes',
      paragraphs: asStringArray(entry.paragraphs),
    }))
    .filter((section) => section.paragraphs.length > 0);
}

function normalizeBlogDoc(doc: SanityBlogDoc): BlogPostItem | null {
  if (!doc.slug || !doc.title) {
    return null;
  }
  const authorName = doc.authorName || 'Scace Editorial';
  const initials = authorName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const seoTitle = doc.seo?.metaTitle || doc.seoTitle;
  const seoDescription = doc.seo?.metaDescription || doc.seoDescription;

  return {
    id: doc.id || doc.slug,
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt || '',
    category: normalizeBlogCategory(doc.category),
    publishedAt: doc.publishedAt ? doc.publishedAt.slice(0, 10) : '2026-11-24',
    readTime: doc.readTime || '5 min read',
    featured: Boolean(doc.featured),
    authorName,
    authorRole: doc.authorRole || 'Scace Operations Team',
    authorMedia: {
      sanityImage: doc.authorAvatar ?? null,
      fallbackKey: 'elenaAvatar',
      fallbackInitials: initials || 'SC',
      alt: doc.authorAvatar?.alt || authorName,
    },
    coverMedia: {
      sanityImage: doc.coverImage ?? null,
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'SC',
      alt: doc.coverImage?.alt || doc.title,
    },
    keyTakeaways: asStringArray(doc.keyTakeaways),
    sections: normalizeBlogSections(doc.sections),
    seoTitle,
    seoDescription,
    seo: normalizeSeoFields(doc.seo, {
      metaTitle: seoTitle,
      metaDescription: seoDescription,
      ogImage: doc.coverImage ?? null,
      canonicalPath: `/blogs/${doc.slug}`,
    }),
  };
}

function normalizeIndustryMetrics(
  value: unknown,
  fallback: Array<{value: string; label: string}>,
): Array<{value: string; label: string}> {
  if (!Array.isArray(value) || value.length === 0) {
    return fallback;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry) => ({
      value: typeof entry.value === 'string' ? entry.value : '',
      label: typeof entry.label === 'string' ? entry.label : '',
    }))
    .filter((item) => item.value.length > 0 && item.label.length > 0);
  return parsed.length ? parsed : fallback;
}

function normalizePainSolutions(
  value: unknown,
  fallback: IndustryPainSolution[],
): IndustryPainSolution[] {
  if (!Array.isArray(value) || value.length === 0) {
    return fallback;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry) => ({
      challenge: typeof entry.challenge === 'string' ? entry.challenge : '',
      howScaceFits: typeof entry.howScaceFits === 'string' ? entry.howScaceFits : '',
      impactMetric: typeof entry.impactMetric === 'string' ? entry.impactMetric : '',
    }))
    .filter((item) => item.challenge.length > 0 && item.howScaceFits.length > 0);
  return parsed.length ? parsed : fallback;
}

function normalizeDailyWorkflow(
  value: unknown,
  fallback: IndustryWorkflowStep[],
): IndustryWorkflowStep[] {
  if (!Array.isArray(value) || value.length === 0) {
    return fallback;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry) => ({
      timeWindow: typeof entry.timeWindow === 'string' ? entry.timeWindow : 'Shift Window',
      stageTitle: typeof entry.stageTitle === 'string' ? entry.stageTitle : 'Operational Step',
      scaceModule: typeof entry.scaceModule === 'string' ? entry.scaceModule : 'Scace Platform',
      operationalAction: typeof entry.operationalAction === 'string' ? entry.operationalAction : '',
      outcome: typeof entry.outcome === 'string' ? entry.outcome : '',
    }))
    .filter((item) => item.operationalAction.length > 0);
  return parsed.length ? parsed : fallback;
}

function normalizeIndustryDoc(
  doc: SanityIndustryDoc,
  fallbackIndex = 0,
): IndustryProfileItem | null {
  if (!doc.slug || (!doc.name && !doc.headline)) {
    return null;
  }
  const matchedSeed =
    SEED_INDUSTRIES.find((item) => item.slug === doc.slug) ??
    SEED_INDUSTRIES[fallbackIndex % SEED_INDUSTRIES.length];

  const name = doc.name || matchedSeed.name;

  return {
    id: doc.id || matchedSeed.id,
    slug: doc.slug,
    name,
    tagline: doc.tagline || matchedSeed.tagline,
    headline: doc.headline || matchedSeed.headline,
    summary: doc.summary || matchedSeed.summary,
    heroMetrics: normalizeIndustryMetrics(doc.heroMetrics, matchedSeed.heroMetrics),
    recommendedModules: asStringArray(doc.recommendedModules, matchedSeed.recommendedModules),
    painSolutions: normalizePainSolutions(doc.painSolutions, matchedSeed.painSolutions),
    dailyWorkflow: normalizeDailyWorkflow(doc.dailyWorkflow, matchedSeed.dailyWorkflow),
    testimonialQuote: doc.testimonialQuote || matchedSeed.testimonialQuote,
    testimonialAuthor: doc.testimonialAuthor || matchedSeed.testimonialAuthor,
    testimonialRole: doc.testimonialRole || matchedSeed.testimonialRole,
    coverMedia: doc.coverImage
      ? {
          sanityImage: doc.coverImage,
          fallbackKey: matchedSeed.coverMedia.fallbackKey,
          fallbackInitials: matchedSeed.coverMedia.fallbackInitials,
          alt: doc.coverImage.alt || name,
        }
      : matchedSeed.coverMedia,
    publishedAt: doc.publishedAt ? doc.publishedAt.slice(0, 10) : matchedSeed.publishedAt,
    seo: normalizeSeoFields(doc.seo, {
      ...matchedSeed.seo,
      ogImage: doc.coverImage ?? matchedSeed.seo?.ogImage ?? null,
    }),
  };
}

function mergeMediaSource(
  image: SanityImageAsset | null | undefined,
  fallback: MediaSource,
): MediaSource {
  if (!image) {
    return fallback;
  }
  return {
    ...fallback,
    sanityImage: image,
    alt: pickString(image.alt, fallback.alt),
  };
}

function normalizeHomeAvatars(value: unknown): FloatingAvatarItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    return SEED_HOME_PAGE.avatars;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry, idx) => {
      const fallback = SEED_HOME_PAGE.avatars[idx % SEED_HOME_PAGE.avatars.length];
      const sanityImage = (entry.avatar as SanityImageAsset | null | undefined) ?? null;
      return {
        id: pickString(entry.id, fallback.id),
        name: pickString(entry.name, fallback.name),
        role: pickString(entry.role, fallback.role),
        initials: pickString(entry.initials, fallback.initials),
        positionClass: pickString(entry.positionClass, fallback.positionClass),
        arrowDirection:
          entry.arrowDirection === 'left' || entry.arrowDirection === 'right'
            ? entry.arrowDirection
            : fallback.arrowDirection,
        isMonogramOnly:
          typeof entry.isMonogramOnly === 'boolean'
            ? entry.isMonogramOnly
            : fallback.isMonogramOnly,
        media: mergeMediaSource(sanityImage, fallback.media),
      };
    });
  return parsed.length > 0 ? parsed : SEED_HOME_PAGE.avatars;
}

function normalizeHomeFloorFeed(value: unknown): FloorActivityItem[] {
  if (!Array.isArray(value) || value.length === 0) {
    return SEED_HOME_PAGE.floorFeed;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry, idx) => {
      const fallback = SEED_HOME_PAGE.floorFeed[idx % SEED_HOME_PAGE.floorFeed.length];
      const sanityImage = (entry.avatar as SanityImageAsset | null | undefined) ?? null;
      return {
        id: pickString(entry.id, fallback.id),
        authorName: pickString(entry.authorName, fallback.authorName),
        role: pickString(entry.role, fallback.role),
        timestamp: pickString(entry.timestamp, fallback.timestamp),
        message: pickString(entry.message, fallback.message),
        media: mergeMediaSource(sanityImage, fallback.media),
      };
    });
  return parsed.length > 0 ? parsed : SEED_HOME_PAGE.floorFeed;
}

export async function fetchSiteSettings(): Promise<SiteSettingsData> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_SITE_SETTINGS;
  }
  try {
    const doc = await client.fetch<Partial<SiteSettingsData> | null>(SITE_SETTINGS_QUERY);
    if (!doc) {
      return SEED_SITE_SETTINGS;
    }
    return mergeWithSeed(SEED_SITE_SETTINGS, doc);
  } catch {
    return SEED_SITE_SETTINGS;
  }
}

export async function fetchPageSeo(routePath: string): Promise<PageSeoDocument | null> {
  const seed = SEED_PAGE_SEO[routePath] ?? null;
  const client = getSanityReadClient();
  if (!client) {
    return seed;
  }
  try {
    const doc = await client.fetch<{
      routePath?: string;
      pageLabel?: string;
      seo?: SanitySeoFields | null;
    } | null>(PAGE_SEO_BY_ROUTE_QUERY, {routePath});
    if (!doc) {
      return seed;
    }
    return {
      routePath: pickString(doc.routePath, routePath),
      pageLabel: pickString(doc.pageLabel, seed?.pageLabel ?? ''),
      ...normalizeSeoFields(doc.seo, seed ?? undefined),
    };
  } catch {
    return seed;
  }
}

export async function fetchNoIndexRoutes(): Promise<string[]> {
  const seedExcluded = Object.values(SEED_PAGE_SEO)
    .filter((entry) => entry.noIndex)
    .map((entry) => entry.routePath);

  const client = getSanityReadClient();
  if (!client) {
    return seedExcluded;
  }
  try {
    const docs = await client.fetch<Array<{routePath?: string}>>(NO_INDEX_PAGE_SEO_QUERY);
    const dynamicExcluded = (Array.isArray(docs) ? docs : [])
      .map((item) => item.routePath)
      .filter((path): path is string => typeof path === 'string' && path.startsWith('/'));
    return Array.from(new Set([...seedExcluded, ...dynamicExcluded]));
  } catch {
    return seedExcluded;
  }
}

export async function fetchHomePage(): Promise<HomePageData> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_HOME_PAGE;
  }
  try {
    const doc = await client.fetch<
      | (Partial<HomePageData> & {
          showcaseImage?: HomePageData['showcaseMedia']['sanityImage'];
          testimonial?: {
            quote?: string;
            authorName?: string;
            authorRole?: string;
            avatar?: HomePageData['testimonialMedia']['sanityImage'];
          };
        })
      | null
    >(HOME_PAGE_QUERY);
    if (!doc) {
      return SEED_HOME_PAGE;
    }
    const merged = mergeWithSeed(SEED_HOME_PAGE, doc);
    return {
      ...merged,
      avatars: normalizeHomeAvatars(doc.avatars),
      erpMonthlyRevenue: pickArray<RevenueMonthPoint>(
        doc.erpMonthlyRevenue,
        SEED_HOME_PAGE.erpMonthlyRevenue,
      ),
      posChannels: pickArray<AlertChannelItem>(doc.posChannels, SEED_HOME_PAGE.posChannels),
      floorFeed: normalizeHomeFloorFeed(doc.floorFeed),
      testimonialQuote: pickString(doc.testimonial?.quote, merged.testimonialQuote),
      testimonialAuthor: pickString(doc.testimonial?.authorName, merged.testimonialAuthor),
      testimonialRole: pickString(doc.testimonial?.authorRole, merged.testimonialRole),
      testimonialMedia: mergeMediaSource(doc.testimonial?.avatar, SEED_HOME_PAGE.testimonialMedia),
      showcaseMedia: mergeMediaSource(doc.showcaseImage, SEED_HOME_PAGE.showcaseMedia),
      seo: normalizeSeoFields(doc.seo, SEED_HOME_PAGE.seo),
    };
  } catch {
    return SEED_HOME_PAGE;
  }
}

function normalizeWorkforceFeatures(value: unknown): WorkforceFeatureCard[] {
  if (!Array.isArray(value) || value.length === 0) {
    return SEED_WORKFORCE_PAGE.features;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry, idx) => {
      const fallback = SEED_WORKFORCE_PAGE.features[idx % SEED_WORKFORCE_PAGE.features.length];
      return {
        id: typeof entry.id === 'string' && entry.id ? entry.id : fallback.id,
        tag: typeof entry.tag === 'string' && entry.tag ? entry.tag : fallback.tag,
        title: typeof entry.title === 'string' && entry.title ? entry.title : fallback.title,
        description:
          typeof entry.description === 'string' && entry.description
            ? entry.description
            : fallback.description,
        metricLabel:
          typeof entry.metricLabel === 'string' && entry.metricLabel
            ? entry.metricLabel
            : fallback.metricLabel,
        metricValue:
          typeof entry.metricValue === 'string' && entry.metricValue
            ? entry.metricValue
            : fallback.metricValue,
      };
    });
  return parsed.length ? parsed : SEED_WORKFORCE_PAGE.features;
}

function normalizeWorkforceChecklist(value: unknown): WorkforceChecklistPreview[] {
  if (!Array.isArray(value) || value.length === 0) {
    return SEED_WORKFORCE_PAGE.checklistTemplates;
  }
  const parsed = value
    .filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === 'object'),
    )
    .map((entry, idx) => {
      const fallback =
        SEED_WORKFORCE_PAGE.checklistTemplates[idx % SEED_WORKFORCE_PAGE.checklistTemplates.length];
      return {
        id: typeof entry.id === 'string' && entry.id ? entry.id : fallback.id,
        title: typeof entry.title === 'string' && entry.title ? entry.title : fallback.title,
        windowLabel:
          typeof entry.windowLabel === 'string' && entry.windowLabel
            ? entry.windowLabel
            : fallback.windowLabel,
        station:
          typeof entry.station === 'string' && entry.station ? entry.station : fallback.station,
        completed: typeof entry.completed === 'boolean' ? entry.completed : fallback.completed,
      };
    });
  return parsed.length ? parsed : SEED_WORKFORCE_PAGE.checklistTemplates;
}

export async function fetchWorkforcePage(): Promise<WorkforcePageData> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_WORKFORCE_PAGE;
  }
  try {
    const doc = await client.fetch<
      | (Partial<WorkforcePageData> & {
          proofAvatar?: SanityImageAsset | null;
          showcaseImage?: SanityImageAsset | null;
        })
      | null
    >(WORKFORCE_PAGE_QUERY);
    if (!doc) {
      return SEED_WORKFORCE_PAGE;
    }
    const merged = mergeWithSeed(SEED_WORKFORCE_PAGE, doc);
    return {
      ...merged,
      features: normalizeWorkforceFeatures(doc.features),
      checklistTemplates: normalizeWorkforceChecklist(doc.checklistTemplates),
      proofMedia: mergeMediaSource(doc.proofAvatar, SEED_WORKFORCE_PAGE.proofMedia),
      showcaseMedia: mergeMediaSource(doc.showcaseImage, SEED_WORKFORCE_PAGE.showcaseMedia),
      seo: normalizeSeoFields(doc.seo, SEED_WORKFORCE_PAGE.seo),
    };
  } catch {
    return SEED_WORKFORCE_PAGE;
  }
}

async function fetchSingletonPage<T extends {seo?: SanitySeoFields}>(
  query: string,
  seed: T,
  transform?: (doc: Record<string, unknown>, merged: T) => T,
): Promise<T> {
  const client = getSanityReadClient();
  if (!client) {
    return seed;
  }
  try {
    const doc = await client.fetch<Record<string, unknown> | null>(query);
    if (!doc) {
      return seed;
    }
    const merged = mergeWithSeed(seed, doc);
    const result: T = {
      ...merged,
      seo: normalizeSeoFields(doc.seo as SanitySeoFields | null | undefined, seed.seo),
    };
    return transform ? transform(doc, result) : result;
  } catch {
    return seed;
  }
}

export function fetchSolutionsPage(): Promise<SolutionsPageData> {
  return fetchSingletonPage(SOLUTIONS_PAGE_QUERY, SEED_SOLUTIONS_PAGE, (doc, merged) => ({
    ...merged,
    fieldOpsMedia: mergeMediaSource(
      doc.fieldOpsImage as SanityImageAsset | null | undefined,
      SEED_SOLUTIONS_PAGE.fieldOpsMedia,
    ),
  }));
}

export function fetchIndustriesPage(): Promise<IndustriesPageData> {
  return fetchSingletonPage(INDUSTRIES_PAGE_QUERY, SEED_INDUSTRIES_PAGE);
}

export function fetchIntegrationsPage(): Promise<IntegrationsPageData> {
  return fetchSingletonPage(INTEGRATIONS_PAGE_QUERY, SEED_INTEGRATIONS_PAGE);
}

export function fetchPricingPage(): Promise<PricingPageData> {
  return fetchSingletonPage(PRICING_PAGE_QUERY, SEED_PRICING_PAGE);
}

export function fetchErpPage(): Promise<ErpPageData> {
  return fetchSingletonPage(ERP_PAGE_QUERY, SEED_ERP_PAGE);
}

export function fetchPosPage(): Promise<PosPageData> {
  return fetchSingletonPage(POS_PAGE_QUERY, SEED_POS_PAGE, (doc, merged) => ({
    ...merged,
    quoteMedia: mergeMediaSource(
      doc.quoteAvatar as SanityImageAsset | null | undefined,
      SEED_POS_PAGE.quoteMedia,
    ),
    showcaseMedia: mergeMediaSource(
      doc.showcaseImage as SanityImageAsset | null | undefined,
      SEED_POS_PAGE.showcaseMedia,
    ),
  }));
}

export function fetchProductionPage(): Promise<ProductionPageData> {
  return fetchSingletonPage(PRODUCTION_PAGE_QUERY, SEED_PRODUCTION_PAGE, (doc, merged) => ({
    ...merged,
    quoteMedia: mergeMediaSource(
      doc.quoteAvatar as SanityImageAsset | null | undefined,
      SEED_PRODUCTION_PAGE.quoteMedia,
    ),
  }));
}

export function fetchBlogsPage(): Promise<BlogsPageData> {
  return fetchSingletonPage(BLOGS_PAGE_QUERY, SEED_BLOGS_PAGE);
}

export function fetchDemoPage(): Promise<DemoPageData> {
  return fetchSingletonPage(DEMO_PAGE_QUERY, SEED_DEMO_PAGE, (doc, merged) => ({
    ...merged,
    contactMedia: mergeMediaSource(
      doc.contactAvatar as SanityImageAsset | null | undefined,
      SEED_DEMO_PAGE.contactMedia,
    ),
  }));
}

export function fetchDownloadsPage(): Promise<DownloadsPageData> {
  return fetchSingletonPage(DOWNLOADS_PAGE_QUERY, SEED_DOWNLOADS_PAGE);
}

function normalizeSolutionDoc(doc: Partial<SolutionModuleItem>, index: number): SolutionModuleItem {
  const fallback = SEED_SOLUTIONS[index % SEED_SOLUTIONS.length];
  return {
    id: doc.id || fallback.id,
    slug: doc.slug || fallback.slug,
    code: doc.code || fallback.code,
    category: normalizeSolutionCategory(doc.category, fallback.category),
    title: doc.title || fallback.title,
    description: doc.description || fallback.description,
    highlights: asStringArray(doc.highlights, fallback.highlights ?? []),
    tags: asStringArray(doc.tags, fallback.tags),
    metricLabel: doc.metricLabel || fallback.metricLabel,
    metricBadge: doc.metricBadge || fallback.metricBadge,
    metricValue: doc.metricValue || fallback.metricValue,
    metricSubtext: doc.metricSubtext || fallback.metricSubtext,
    ctaLabel: doc.ctaLabel || fallback.ctaLabel,
    ctaTo: doc.ctaTo || fallback.ctaTo,
    darkAccent: typeof doc.darkAccent === 'boolean' ? doc.darkAccent : fallback.darkAccent,
    compactGroup: typeof doc.compactGroup === 'boolean' ? doc.compactGroup : fallback.compactGroup,
    seo: normalizeSeoFields(doc.seo, fallback.seo),
  };
}

function normalizeIntegrationDoc(doc: Partial<IntegrationItem>, index: number): IntegrationItem {
  const fallback = SEED_INTEGRATIONS[index % SEED_INTEGRATIONS.length];
  return {
    id: doc.id || fallback.id,
    name: doc.name || fallback.name,
    category: doc.category || fallback.category,
    badgeLabel: doc.badgeLabel || fallback.badgeLabel,
    isNativeBadge:
      typeof doc.isNativeBadge === 'boolean' ? doc.isNativeBadge : fallback.isNativeBadge,
    description: doc.description || fallback.description,
    syncCadence: doc.syncCadence || fallback.syncCadence,
    iconKey: doc.iconKey || fallback.iconKey,
  };
}

function normalizePricingTierDoc(doc: Partial<PricingTierItem>, index: number): PricingTierItem {
  const fallback = SEED_PRICING_TIERS[index % SEED_PRICING_TIERS.length];
  return {
    id: doc.id || fallback.id,
    name: doc.name || fallback.name,
    monthlyPriceKsh:
      typeof doc.monthlyPriceKsh === 'number' ? doc.monthlyPriceKsh : fallback.monthlyPriceKsh,
    description: doc.description || fallback.description,
    features: asStringArray(doc.features, fallback.features),
    ctaLabel: doc.ctaLabel || fallback.ctaLabel,
    ctaTo: doc.ctaTo || fallback.ctaTo,
    featured: typeof doc.featured === 'boolean' ? doc.featured : fallback.featured,
    badgeText: doc.badgeText ?? fallback.badgeText,
  };
}

function normalizeComparisonRowDoc(
  doc: Partial<ComparisonRowItem>,
  index: number,
): ComparisonRowItem {
  const fallback = SEED_COMPARISON_ROWS[index % SEED_COMPARISON_ROWS.length];
  return {
    id: doc.id || fallback.id,
    capability: doc.capability || fallback.capability,
    starter: doc.starter || fallback.starter,
    growth: doc.growth || fallback.growth,
    enterprise: doc.enterprise || fallback.enterprise,
  };
}

export async function fetchSolutions(): Promise<SolutionModuleItem[]> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_SOLUTIONS;
  }
  try {
    const docs = await client.fetch<Partial<SolutionModuleItem>[]>(SOLUTIONS_QUERY);
    if (!Array.isArray(docs) || docs.length === 0) {
      return SEED_SOLUTIONS;
    }
    return docs.map((mod, idx) => normalizeSolutionDoc(mod, idx));
  } catch {
    return SEED_SOLUTIONS;
  }
}

export async function fetchIndustries(): Promise<IndustryProfileItem[]> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_INDUSTRIES;
  }
  try {
    const docs = await client.fetch<SanityIndustryDoc[]>(INDUSTRIES_QUERY);
    if (!Array.isArray(docs) || docs.length === 0) {
      return SEED_INDUSTRIES;
    }
    const normalized = docs
      .map((doc, idx) => normalizeIndustryDoc(doc, idx))
      .filter((item): item is IndustryProfileItem => item !== null);
    return normalized.length ? normalized : SEED_INDUSTRIES;
  } catch {
    return SEED_INDUSTRIES;
  }
}

export async function fetchIndustryBySlug(slug: string): Promise<IndustryProfileItem | null> {
  const seedFallback = SEED_INDUSTRIES.find((item) => item.slug === slug) ?? null;
  const client = getSanityReadClient();
  if (!client) {
    return seedFallback;
  }
  try {
    const doc = await client.fetch<SanityIndustryDoc | null>(INDUSTRY_BY_SLUG_QUERY, {slug});
    if (!doc) {
      return seedFallback;
    }
    return normalizeIndustryDoc(doc) ?? seedFallback;
  } catch {
    return seedFallback;
  }
}

export async function fetchIndustrySlugs(): Promise<
  Array<{slug: string; publishedAt?: string; noIndex?: boolean}>
> {
  const seedSlugs = SEED_INDUSTRIES.map((ind) => ({
    slug: ind.slug,
    publishedAt: ind.publishedAt,
    noIndex: ind.seo?.noIndex,
  }));
  const client = getSanityReadClient();
  if (!client) {
    return seedSlugs;
  }
  try {
    const docs =
      await client.fetch<Array<{slug?: string; publishedAt?: string; noIndex?: boolean}>>(
        INDUSTRY_SLUGS_QUERY,
      );
    if (!Array.isArray(docs) || docs.length === 0) {
      return seedSlugs;
    }
    const normalized = docs
      .filter((item): item is {slug: string; publishedAt?: string; noIndex?: boolean} =>
        Boolean(item?.slug),
      )
      .map((item) => ({
        slug: item.slug,
        publishedAt: item.publishedAt ? item.publishedAt.slice(0, 10) : undefined,
        noIndex: Boolean(item.noIndex),
      }));
    return normalized.length ? normalized : seedSlugs;
  } catch {
    return seedSlugs;
  }
}

export async function fetchIntegrations(): Promise<IntegrationItem[]> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_INTEGRATIONS;
  }
  try {
    const docs = await client.fetch<Partial<IntegrationItem>[]>(INTEGRATIONS_QUERY);
    if (!Array.isArray(docs) || docs.length === 0) {
      return SEED_INTEGRATIONS;
    }
    return docs.map((item, idx) => normalizeIntegrationDoc(item, idx));
  } catch {
    return SEED_INTEGRATIONS;
  }
}

export async function fetchPricingData(): Promise<{
  tiers: PricingTierItem[];
  comparisonRows: ComparisonRowItem[];
}> {
  const client = getSanityReadClient();
  if (!client) {
    return {
      tiers: SEED_PRICING_TIERS,
      comparisonRows: SEED_COMPARISON_ROWS,
    };
  }
  try {
    const [tiers, comparisonRows] = await Promise.all([
      client.fetch<Partial<PricingTierItem>[]>(PRICING_TIERS_QUERY),
      client.fetch<Partial<ComparisonRowItem>[]>(COMPARISON_ROWS_QUERY),
    ]);
    return {
      tiers:
        Array.isArray(tiers) && tiers.length
          ? tiers.map((tier, idx) => normalizePricingTierDoc(tier, idx))
          : SEED_PRICING_TIERS,
      comparisonRows:
        Array.isArray(comparisonRows) && comparisonRows.length
          ? comparisonRows.map((row, idx) => normalizeComparisonRowDoc(row, idx))
          : SEED_COMPARISON_ROWS,
    };
  } catch {
    return {
      tiers: SEED_PRICING_TIERS,
      comparisonRows: SEED_COMPARISON_ROWS,
    };
  }
}

export async function fetchSuiteOperationalData(): Promise<SuiteOperationalData> {
  return SEED_SUITE_DATA;
}

export async function fetchBlogPosts(): Promise<BlogPostItem[]> {
  const client = getSanityReadClient();
  if (!client) {
    return SEED_BLOG_POSTS;
  }
  try {
    const docs = await client.fetch<SanityBlogDoc[]>(BLOG_POSTS_QUERY);
    if (!Array.isArray(docs) || docs.length === 0) {
      return SEED_BLOG_POSTS;
    }
    const normalized = docs
      .map((doc) => normalizeBlogDoc(doc))
      .filter((item): item is BlogPostItem => item !== null);
    return normalized.length ? normalized : SEED_BLOG_POSTS;
  } catch {
    return SEED_BLOG_POSTS;
  }
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  const seedFallback = SEED_BLOG_POSTS.find((post) => post.slug === slug) ?? null;
  const client = getSanityReadClient();
  if (!client) {
    return seedFallback;
  }
  try {
    const doc = await client.fetch<SanityBlogDoc | null>(BLOG_POST_BY_SLUG_QUERY, {slug});
    if (!doc) {
      return seedFallback;
    }
    return normalizeBlogDoc(doc) ?? seedFallback;
  } catch {
    return seedFallback;
  }
}

export async function fetchBlogSlugs(): Promise<
  Array<{slug: string; publishedAt?: string; noIndex?: boolean}>
> {
  const seedSlugs = SEED_BLOG_POSTS.map((post) => ({
    slug: post.slug,
    publishedAt: post.publishedAt,
    noIndex: post.seo?.noIndex,
  }));
  const client = getSanityReadClient();
  if (!client) {
    return seedSlugs;
  }
  try {
    const docs =
      await client.fetch<Array<{slug?: string; publishedAt?: string; noIndex?: boolean}>>(
        BLOG_SLUGS_QUERY,
      );
    if (!Array.isArray(docs) || docs.length === 0) {
      return seedSlugs;
    }
    const normalized = docs
      .filter((item): item is {slug: string; publishedAt?: string; noIndex?: boolean} =>
        Boolean(item?.slug),
      )
      .map((item) => ({
        slug: item.slug,
        publishedAt: item.publishedAt ? item.publishedAt.slice(0, 10) : undefined,
        noIndex: Boolean(item.noIndex),
      }));
    return normalized.length ? normalized : seedSlugs;
  } catch {
    return seedSlugs;
  }
}
