import {getPublicEnv, isUsableRuntimeUrl} from '@/lib/runtime-env';
import {buildWebpImageUrl} from '@/sanity/image';
import type {PricingTierItem, SanityImageAsset, SanitySeoFields, SiteSettingsData} from './types';

export interface RouteSeoInput {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  imageUrl?: string;
  keywords?: string[];
  noIndex?: boolean;
  siteUrl?: string;
  twitterHandle?: string;
  brandName?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_SITE_URL = 'https://scace.io';

export function getCanonicalBaseUrl(preferredSiteUrl?: string): string {
  if (isUsableRuntimeUrl(preferredSiteUrl)) {
    return preferredSiteUrl.replace(/\/+$/, '');
  }

  const runtimeAppUrl = getPublicEnv('APP_URL');
  if (isUsableRuntimeUrl(runtimeAppUrl)) {
    return runtimeAppUrl.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined' && isUsableRuntimeUrl(window.location?.origin)) {
    return window.location.origin.replace(/\/+$/, '');
  }

  return DEFAULT_SITE_URL;
}

export function resolveRequestOrigin(request: Request): string {
  const runtimeAppUrl = getPublicEnv('APP_URL');
  if (isUsableRuntimeUrl(runtimeAppUrl)) {
    return runtimeAppUrl.replace(/\/+$/, '');
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, '');
  }

  try {
    const requestOrigin = new URL(request.url).origin;
    if (isUsableRuntimeUrl(requestOrigin)) {
      return requestOrigin.replace(/\/+$/, '');
    }
  } catch {
    // Ignore malformed request URL and fall back to canonical URL
  }

  return getCanonicalBaseUrl();
}

export function resolveSanityOgImageUrl(
  primaryImage?: SanityImageAsset | null,
  fallbackImage?: SanityImageAsset | null,
  baseUrl?: string,
): string {
  const candidate = primaryImage ?? fallbackImage ?? null;
  const webp = buildWebpImageUrl(candidate, {
    width: 1200,
    height: 630,
    fit: 'crop',
    quality: 85,
  });
  if (webp) {
    return webp;
  }
  const resolvedBase = (baseUrl ?? DEFAULT_SITE_URL).replace(/\/+$/, '');
  return `${resolvedBase}/favicon.svg`;
}

export function mergeRouteSeo(params: {
  sanitySeo?: SanitySeoFields | null;
  settings?: SiteSettingsData | null;
  fallbackTitle: string;
  fallbackDescription: string;
  path: string;
  ogType?: 'website' | 'article';
  coverImage?: SanityImageAsset | null;
  keywords?: string[];
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}) {
  const {
    sanitySeo,
    settings,
    fallbackTitle,
    fallbackDescription,
    path,
    ogType,
    coverImage,
    keywords,
    jsonLd,
  } = params;

  const baseUrl = getCanonicalBaseUrl(settings?.siteUrl);
  const title = sanitySeo?.metaTitle?.trim() || fallbackTitle;
  const description = sanitySeo?.metaDescription?.trim() || fallbackDescription;
  const canonicalPath = sanitySeo?.canonicalPath?.trim() || path;
  const mergedKeywords =
    sanitySeo?.focusKeywords && sanitySeo.focusKeywords.length > 0
      ? sanitySeo.focusKeywords
      : keywords;

  const imageUrl = resolveSanityOgImageUrl(
    sanitySeo?.ogImage ?? coverImage ?? null,
    settings?.defaultOgImage ?? null,
    baseUrl,
  );

  return buildRouteHead({
    title,
    description,
    path: canonicalPath,
    ogType,
    imageUrl,
    keywords: mergedKeywords,
    noIndex: Boolean(sanitySeo?.noIndex),
    siteUrl: settings?.siteUrl,
    twitterHandle: settings?.twitterHandle,
    brandName: settings?.brandName || 'Scace',
    jsonLd,
  });
}

export function buildRouteHead(input: RouteSeoInput) {
  const baseUrl = getCanonicalBaseUrl(input.siteUrl);
  const normalizedPath = input.path.startsWith('/') ? input.path : `/${input.path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath === '/' ? '' : normalizedPath}`;
  const brandName = input.brandName ?? 'Scace';

  const meta: Array<Record<string, string>> = [
    {title: input.title},
    {name: 'description', content: input.description},
    {property: 'og:type', content: input.ogType ?? 'website'},
    {property: 'og:site_name', content: brandName},
    {property: 'og:title', content: input.title},
    {property: 'og:description', content: input.description},
    {property: 'og:url', content: canonicalUrl},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: input.title},
    {name: 'twitter:description', content: input.description},
  ];

  if (input.twitterHandle) {
    meta.push({name: 'twitter:site', content: input.twitterHandle});
  }

  if (input.keywords && input.keywords.length > 0) {
    meta.push({name: 'keywords', content: input.keywords.join(', ')});
  }

  if (input.imageUrl) {
    meta.push({property: 'og:image', content: input.imageUrl});
    meta.push({property: 'og:image:width', content: '1200'});
    meta.push({property: 'og:image:height', content: '630'});
    meta.push({name: 'twitter:image', content: input.imageUrl});
  }

  if (input.noIndex) {
    meta.push({name: 'robots', content: 'noindex, nofollow'});
  } else {
    meta.push({name: 'robots', content: 'index, follow'});
  }

  const links = [{rel: 'canonical', href: canonicalUrl}];

  const jsonLdList = input.jsonLd
    ? Array.isArray(input.jsonLd)
      ? input.jsonLd
      : [input.jsonLd]
    : [];

  const scripts = jsonLdList.map((schema) => ({
    type: 'application/ld+json',
    children: JSON.stringify(schema),
  }));

  return {meta, links, scripts};
}

export function buildBreadcrumbJsonLd(
  items: Array<{name: string; path: string}>,
  siteUrl?: string,
): Record<string, unknown> {
  const base = getCanonicalBaseUrl(siteUrl);
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const normalized =
        item.path === '/' ? '' : item.path.startsWith('/') ? item.path : `/${item.path}`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: `${base}${normalized}`,
      };
    }),
  };
}

export function buildOrganizationJsonLd(
  settings?: SiteSettingsData | null,
  tiers?: PricingTierItem[] | null,
): Record<string, unknown> {
  const baseUrl = getCanonicalBaseUrl(settings?.siteUrl);
  const org = settings?.seoOrganization;
  const appName = org?.legalName || settings?.brandName || 'Scace Operations Cloud';
  const description =
    org?.description ||
    settings?.defaultSeoDescription ||
    'Cloud POS and ERP platform with multi-branch inventory and a Ksh ledger, M-Pesa STK Push point of sale with KRA eTIMS receipts, recipe-driven manufacturing, and Android shift rosters.';

  const pricedTiers = (Array.isArray(tiers) ? tiers : []).filter(
    (tier) => typeof tier.monthlyPriceKsh === 'number' && Number.isFinite(tier.monthlyPriceKsh),
  );

  const offerPayload =
    pricedTiers.length > 0
      ? {
          '@type': 'AggregateOffer',
          priceCurrency: 'KES',
          lowPrice: String(Math.min(...pricedTiers.map((t) => t.monthlyPriceKsh))),
          highPrice: String(Math.max(...pricedTiers.map((t) => t.monthlyPriceKsh))),
          offerCount: pricedTiers.length,
        }
      : {
          '@type': 'AggregateOffer',
          priceCurrency: 'KES',
          lowPrice: '6500',
          highPrice: '45000',
          offerCount: 3,
        };

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: appName,
    alternateName: settings?.brandName || 'Scace',
    url: baseUrl,
    applicationCategory: org?.applicationCategory || 'BusinessApplication',
    applicationSubCategory: org?.applicationSubCategory || 'POS and ERP software',
    operatingSystem: org?.operatingSystem || 'Web, Android',
    description,
    ...(org?.featureList?.length ? {featureList: org.featureList} : {}),
    offers: offerPayload,
    provider: {
      '@type': 'Organization',
      name: appName,
      url: baseUrl,
      email: settings?.contactEmail || 'info@scace.io',
      telephone: settings?.contactPhone || '+254 712 409 419',
      areaServed: org?.areaServed?.length ? org.areaServed : ['KE', 'UG', 'RW'],
    },
  };
}

export function buildWebsiteJsonLd(settings?: SiteSettingsData | null): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings?.brandName || 'Scace',
    url: getCanonicalBaseUrl(settings?.siteUrl),
  };
}

export const SCACE_ORGANIZATION_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Scace Operations Cloud',
  alternateName: 'Scace',
  url: 'https://www.scace.io',
  applicationCategory: 'BusinessApplication',
  applicationSubCategory: 'POS and ERP software',
  operatingSystem: 'Web, Android',
  description:
    'Cloud POS and ERP platform with multi-branch inventory and a Ksh ledger, M-Pesa STK Push point of sale with KRA eTIMS receipts, recipe-driven manufacturing, and Android shift rosters.',
  featureList: [
    'M-Pesa Daraja STK Push point of sale',
    'KRA eTIMS fiscal invoice signing',
    'Multi-branch inventory, purchase orders and stock transfers',
    'Recipe and bill-of-materials production with batch quality control',
    'Android workforce app with biometric clock-ins and checklists',
    'QuickBooks Online and Xero accounting sync',
    'REST API and signed webhooks',
  ],
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'KES',
    lowPrice: '6500',
    highPrice: '45000',
    offerCount: 3,
  },
  provider: {
    '@type': 'Organization',
    name: 'Scace Operations Cloud',
    url: 'https://www.scace.io',
    email: 'info@scace.io',
    telephone: '+254 712 409 419',
    areaServed: ['KE', 'UG', 'RW'],
  },
};

export const SCACE_WEBSITE_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Scace',
  url: 'https://www.scace.io',
};

export function buildFaqJsonLd(
  faqs: Array<{question: string; answer: string}>,
): Record<string, unknown> | null {
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {'@type': 'Answer', text: f.answer},
    })),
  };
}
