/**
 * Idempotent Sanity CMS seed script for the Scace marketing site.
 *
 * Usage:
 *   npx tsx scripts/seed-sanity.ts --dry-run
 *   SANITY_API_TOKEN=<write-token> npx tsx scripts/seed-sanity.ts
 *   SANITY_API_TOKEN=<write-token> npx tsx scripts/seed-sanity.ts --force
 *
 * Behavior:
 * - Reads SANITY_PROJECT_ID / VITE_SANITY_PROJECT_ID (default: ue631l5m)
 * - Reads SANITY_DATASET / VITE_SANITY_DATASET (default: production)
 * - Uses stable `_id`s matching Sanity Studio singletons and existing records.
 * - Without `--force`: creates missing docs and only fills missing/blank fields
 *   so editor changes already published in Studio are preserved.
 * - With `--force`: replaces each seeded document with the local seed values.
 * - With `--dry-run`: prints planned operations without calling write APIs.
 * - Strips local-only media keys (`fallbackKey`, `fallbackInitials`, `sanityImage`,
 *   `*Media`) before writing to Sanity.
 */

import 'dotenv/config';
import {createClient, type SanityClient} from '@sanity/client';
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
  SEED_WORKFORCE_PAGE,
} from '../src/sanity/seed';

interface SeedDocument {
  _id: string;
  _type: string;
  [key: string]: unknown;
}

const LOCAL_ONLY_KEYS = new Set([
  'id',
  'fallbackKey',
  'fallbackInitials',
  'sanityImage',
  'media',
  'coverMedia',
  'authorMedia',
  'proofMedia',
  'quoteMedia',
  'contactMedia',
  'fieldOpsMedia',
  'showcaseMedia',
  'testimonialMedia',
  'testimonialQuote',
  'testimonialAuthor',
  'testimonialRole',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function makeKey(prefix: string, index: number): string {
  return `${prefix}-${index + 1}`;
}

/**
 * Recursively removes local-only media/fallback keys and ensures every array
 * item that is a plain object has a deterministic Sanity `_key`.
 */
function sanitizeForSanity(value: unknown, keyPrefix = 'item'): unknown {
  if (Array.isArray(value)) {
    return value.map((entry, idx) => {
      const cleaned = sanitizeForSanity(entry, `${keyPrefix}-${idx + 1}`);
      if (isPlainObject(cleaned) && !('_key' in cleaned)) {
        return {
          _key: makeKey(keyPrefix, idx),
          ...cleaned,
        };
      }
      return cleaned;
    });
  }

  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (LOCAL_ONLY_KEYS.has(k) || v === undefined) {
        continue;
      }
      out[k] = sanitizeForSanity(v, k);
    }
    return out;
  }

  return value;
}

function routePathToSeoId(routePath: string): string {
  if (routePath === '/') {
    return 'pageSeo-home';
  }
  const slug = routePath.replace(/^\/+/, '').replace(/[^a-zA-Z0-9-]+/g, '-');
  return `pageSeo-${slug}`;
}

export function buildSeedDocuments(): SeedDocument[] {
  const docs: SeedDocument[] = [];

  // 1. Site Settings singleton
  docs.push({
    _id: 'siteSettings',
    _type: 'siteSettings',
    ...(sanitizeForSanity(SEED_SITE_SETTINGS, 'site') as Record<string, unknown>),
  });

  // 2. Featured Testimonial referenced by Home Page
  docs.push({
    _id: 'testimonial-home',
    _type: 'testimonial',
    quote: SEED_HOME_PAGE.testimonialQuote,
    authorName: SEED_HOME_PAGE.testimonialAuthor,
    authorRole: SEED_HOME_PAGE.testimonialRole,
  });

  // 3. Home Page singleton (with featuredTestimonial reference)
  docs.push({
    _id: 'homePage',
    _type: 'homePage',
    ...(sanitizeForSanity(SEED_HOME_PAGE, 'home') as Record<string, unknown>),
    featuredTestimonial: {
      _type: 'reference',
      _ref: 'testimonial-home',
    },
  });

  // 4. All other Page Singletons
  const pageSingletons: Array<[string, Record<string, unknown>]> = [
    ['workforcePage', SEED_WORKFORCE_PAGE as unknown as Record<string, unknown>],
    ['solutionsPage', SEED_SOLUTIONS_PAGE as unknown as Record<string, unknown>],
    ['industriesPage', SEED_INDUSTRIES_PAGE as unknown as Record<string, unknown>],
    ['integrationsPage', SEED_INTEGRATIONS_PAGE as unknown as Record<string, unknown>],
    ['pricingPage', SEED_PRICING_PAGE as unknown as Record<string, unknown>],
    ['erpPage', SEED_ERP_PAGE as unknown as Record<string, unknown>],
    ['posPage', SEED_POS_PAGE as unknown as Record<string, unknown>],
    ['productionPage', SEED_PRODUCTION_PAGE as unknown as Record<string, unknown>],
    ['blogsPage', SEED_BLOGS_PAGE as unknown as Record<string, unknown>],
    ['demoPage', SEED_DEMO_PAGE as unknown as Record<string, unknown>],
    ['downloadsPage', SEED_DOWNLOADS_PAGE as unknown as Record<string, unknown>],
  ];

  for (const [id, data] of pageSingletons) {
    docs.push({
      _id: id,
      _type: id,
      ...(sanitizeForSanity(data, id) as Record<string, unknown>),
    });
  }

  // 5. Route-level Page SEO docs
  for (const seoDoc of Object.values(SEED_PAGE_SEO)) {
    const {routePath, pageLabel, ...seoFields} = seoDoc;
    docs.push({
      _id: routePathToSeoId(routePath),
      _type: 'pageSeo',
      routePath,
      pageLabel,
      seo: sanitizeForSanity(seoFields, 'seo'),
    });
  }

  // 6. Solution Modules
  SEED_SOLUTIONS.forEach((mod, index) => {
    const {slug, ...rest} = mod;
    docs.push({
      _id: `solution-${slug}`,
      _type: 'solutionModule',
      order: index + 1,
      slug: {_type: 'slug', current: slug},
      ...(sanitizeForSanity(rest, `sol-${slug}`) as Record<string, unknown>),
    });
  });

  // 7. Industry Playbooks (keep testimonial* fields since industryPage defines them)
  SEED_INDUSTRIES.forEach((ind, index) => {
    const {slug, testimonialQuote, testimonialAuthor, testimonialRole, ...rest} = ind;
    docs.push({
      _id: `industry-${slug}`,
      _type: 'industryPage',
      order: index + 1,
      slug: {_type: 'slug', current: slug},
      ...(sanitizeForSanity(rest, `ind-${slug}`) as Record<string, unknown>),
      testimonialQuote,
      testimonialAuthor,
      testimonialRole,
    });
  });

  // 8. Integrations
  SEED_INTEGRATIONS.forEach((item, index) => {
    docs.push({
      _id: `integration-${item.id}`,
      _type: 'integrationItem',
      order: index + 1,
      ...(sanitizeForSanity(item, `int-${item.id}`) as Record<string, unknown>),
    });
  });

  // 9. Pricing Tiers
  SEED_PRICING_TIERS.forEach((tier, index) => {
    docs.push({
      _id: `tier-${tier.id}`,
      _type: 'pricingTier',
      order: index + 1,
      ...(sanitizeForSanity(tier, `tier-${tier.id}`) as Record<string, unknown>),
    });
  });

  // 10. Pricing Comparison Rows
  SEED_COMPARISON_ROWS.forEach((row, index) => {
    docs.push({
      _id: `compare-${row.id}`,
      _type: 'pricingComparisonRow',
      order: index + 1,
      ...(sanitizeForSanity(row, `cmp-${row.id}`) as Record<string, unknown>),
    });
  });

  // 11. Blog Posts
  SEED_BLOG_POSTS.forEach((post) => {
    const {slug, ...rest} = post;
    docs.push({
      _id: `blog-${slug}`,
      _type: 'blogPost',
      slug: {_type: 'slug', current: slug},
      ...(sanitizeForSanity(rest, `blog-${slug}`) as Record<string, unknown>),
    });
  });

  return docs;
}

function isEmptyInSanity(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function computeMissingFields(
  seedDoc: SeedDocument,
  existingDoc: Record<string, unknown>,
): Record<string, unknown> {
  const missing: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(seedDoc)) {
    if (key === '_id' || key === '_type' || value === undefined) {
      continue;
    }
    if (isEmptyInSanity(existingDoc[key])) {
      missing[key] = value;
    }
  }
  return missing;
}

async function run() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const force = args.has('--force');

  const projectId =
    process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || 'ue631l5m';
  const dataset = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production';
  const apiVersion =
    process.env.SANITY_API_VERSION || process.env.VITE_SANITY_API_VERSION || '2025-02-01';
  const token = process.env.SANITY_API_TOKEN || '';

  const docs = buildSeedDocuments();

  if (dryRun) {
    console.log(
      `[dry-run] Prepared ${docs.length} documents for project="${projectId}" dataset="${dataset}" (mode=${force ? 'force-replace' : 'create-and-fill-missing'}).`,
    );
    const countsByType = new Map<string, number>();
    for (const doc of docs) {
      countsByType.set(doc._type, (countsByType.get(doc._type) ?? 0) + 1);
      console.log(`  - ${doc._type} :: ${doc._id} (${Object.keys(doc).length - 2} fields)`);
    }
    console.log('\n[dry-run] Summary by type:');
    for (const [type, count] of countsByType.entries()) {
      console.log(`  ${type}: ${count}`);
    }
    console.log('\n[dry-run] No writes performed.');
    return;
  }

  if (!token) {
    console.error(
      'Missing SANITY_API_TOKEN. Set a Sanity write token in your environment or run with --dry-run to preview.',
    );
    process.exit(1);
  }

  const client: SanityClient = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  });

  const ids = docs.map((d) => d._id);
  const existingDocs = await client.fetch<Array<Record<string, unknown>>>(`*[_id in $ids]`, {ids});
  const existingById = new Map<string, Record<string, unknown>>();
  for (const row of existingDocs) {
    if (typeof row._id === 'string') {
      existingById.set(row._id, row);
    }
  }

  let created = 0;
  let patched = 0;
  let replaced = 0;
  let skipped = 0;

  for (const doc of docs) {
    const existing = existingById.get(doc._id);
    if (!existing) {
      await client.createIfNotExists(doc);
      created += 1;
      console.log(`[created]  ${doc._type} :: ${doc._id}`);
      continue;
    }

    if (force) {
      await client.createOrReplace(doc);
      replaced += 1;
      console.log(`[replaced] ${doc._type} :: ${doc._id}`);
      continue;
    }

    const missing = computeMissingFields(doc, existing);
    const missingKeys = Object.keys(missing);
    if (missingKeys.length === 0) {
      skipped += 1;
      console.log(`[skipped]  ${doc._type} :: ${doc._id} (already populated)`);
      continue;
    }

    await client.patch(doc._id).set(missing).commit();
    patched += 1;
    console.log(`[patched]  ${doc._type} :: ${doc._id} (+${missingKeys.join(', ')})`);
  }

  console.log(
    `\nDone. created=${created} patched=${patched} replaced=${replaced} skipped=${skipped}`,
  );
}

// Run only when executed directly via CLI (not when imported by unit tests)
if (process.argv[1]?.endsWith('seed-sanity.ts')) {
  run().catch((err) => {
    console.error('Sanity seed failed:', err);
    process.exit(1);
  });
}
