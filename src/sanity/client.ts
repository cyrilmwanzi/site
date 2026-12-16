import {createClient, type SanityClient} from '@sanity/client';
import {isSanityConfigured, sanityEnv} from './env';

let cachedReadClient: SanityClient | null = null;
let cachedReadClientKey = '';

export function getSanityReadClient(): SanityClient | null {
  if (!isSanityConfigured()) {
    return null;
  }
  const projectId = sanityEnv.projectId;
  const dataset = sanityEnv.dataset;
  const apiVersion = sanityEnv.apiVersion;
  const clientKey = `${projectId}:${dataset}:${apiVersion}`;

  if (!cachedReadClient || cachedReadClientKey !== clientKey) {
    cachedReadClient = createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: 'published',
    });
    cachedReadClientKey = clientKey;
  }
  return cachedReadClient;
}

export function getSanityWriteClient(): SanityClient | null {
  if (typeof window !== 'undefined' || !isSanityConfigured()) {
    return null;
  }
  const token = typeof process !== 'undefined' ? process.env?.SANITY_API_TOKEN : undefined;
  if (!token) {
    return null;
  }
  return createClient({
    projectId: sanityEnv.projectId,
    dataset: sanityEnv.dataset,
    apiVersion: sanityEnv.apiVersion,
    token,
    useCdn: false,
  });
}

export async function verifySanityConnection(): Promise<{
  configured: boolean;
  reachable: boolean;
  dataset: string;
  apiVersion: string;
  documentCount: number;
  mode: 'live-cdn' | 'seed-fallback';
}> {
  const client = getSanityReadClient();
  if (!client) {
    return {
      configured: false,
      reachable: false,
      dataset: sanityEnv.dataset,
      apiVersion: sanityEnv.apiVersion,
      documentCount: 0,
      mode: 'seed-fallback',
    };
  }

  try {
    const count = await client.fetch<number>(
      `count(*[_type in ["siteSettings", "homePage", "workforcePage", "solutionModule", "industryPage", "integrationItem", "pricingTier", "pricingComparisonRow", "testimonial", "blogPost"]])`,
    );
    return {
      configured: true,
      reachable: true,
      dataset: sanityEnv.dataset,
      apiVersion: sanityEnv.apiVersion,
      documentCount: typeof count === 'number' ? count : 0,
      mode: 'live-cdn',
    };
  } catch {
    return {
      configured: true,
      reachable: false,
      dataset: sanityEnv.dataset,
      apiVersion: sanityEnv.apiVersion,
      documentCount: 0,
      mode: 'seed-fallback',
    };
  }
}
