export interface SitemapEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: number;
  lastmod?: string;
}

export const PUBLIC_SITEMAP_ENTRIES: SitemapEntry[] = [
  {path: '/', changefreq: 'weekly', priority: 1.0},
  {path: '/solutions', changefreq: 'weekly', priority: 0.9},
  {path: '/downloads', changefreq: 'weekly', priority: 0.9},
  {path: '/industries', changefreq: 'weekly', priority: 0.9},
  {path: '/integrations', changefreq: 'weekly', priority: 0.85},
  {path: '/pricing', changefreq: 'weekly', priority: 0.9},
  {path: '/blogs', changefreq: 'weekly', priority: 0.85},
  {path: '/demo', changefreq: 'monthly', priority: 0.85},
  {path: '/erp', changefreq: 'weekly', priority: 0.7},
  {path: '/pos', changefreq: 'weekly', priority: 0.7},
  {path: '/production', changefreq: 'weekly', priority: 0.7},
  {path: '/workforce', changefreq: 'weekly', priority: 0.7},
  {path: '/privacy', changefreq: 'monthly', priority: 0.6},
];

export function buildPublicSitemapEntries(
  blogPosts: Array<{slug: string; publishedAt?: string; noIndex?: boolean}> = [],
  industries: Array<{slug: string; publishedAt?: string; noIndex?: boolean}> = [],
  excludedPaths: string[] = [],
): SitemapEntry[] {
  const excludedSet = new Set(excludedPaths.map((p) => (p.startsWith('/') ? p : `/${p}`)));
  const safePosts = Array.isArray(blogPosts) ? blogPosts : [];
  const safeIndustries = Array.isArray(industries) ? industries : [];

  const staticEntries = PUBLIC_SITEMAP_ENTRIES.filter((entry) => !excludedSet.has(entry.path));

  const industryEntries: SitemapEntry[] = safeIndustries
    .filter((industry) => !industry.noIndex && !excludedSet.has(`/industries/${industry.slug}`))
    .map((industry) => ({
      path: `/industries/${industry.slug}`,
      changefreq: 'weekly',
      priority: 0.85,
      lastmod: industry.publishedAt,
    }));

  const blogEntries: SitemapEntry[] = safePosts
    .filter((post) => !post.noIndex && !excludedSet.has(`/blogs/${post.slug}`))
    .map((post) => ({
      path: `/blogs/${post.slug}`,
      changefreq: 'monthly',
      priority: 0.75,
      lastmod: post.publishedAt,
    }));

  return [...staticEntries, ...industryEntries, ...blogEntries];
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function buildSitemapXml(
  baseUrl: string,
  entries: SitemapEntry[] = PUBLIC_SITEMAP_ENTRIES,
  fallbackLastmod = new Date().toISOString().split('T')[0],
): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const urlNodes = entries
    .map((entry) => {
      const normalizedPath = entry.path === '/' ? '' : entry.path;
      const loc = escapeXml(`${normalizedBase}${normalizedPath}`);
      const lastmod = escapeXml(entry.lastmod ?? fallbackLastmod);
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority.toFixed(1)}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes,
    '</urlset>',
  ].join('\n');
}

const AI_AND_SEARCH_CRAWLERS = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'GPTBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Google-Extended',
];

export function buildRobotsTxt(baseUrl: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const agentBlocks = AI_AND_SEARCH_CRAWLERS.flatMap((agent) => [
    `User-agent: ${agent}`,
    'Allow: /',
    'Disallow: /studio',
    '',
  ]);
  return [
    ...agentBlocks,
    'User-agent: *',
    'Allow: /',
    'Disallow: /studio',
    '',
    `Sitemap: ${normalizedBase}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildLlmsTxt(baseUrl: string): string {
  const b = baseUrl.replace(/\/+$/, '');
  return `# Scace

> Scace is a cloud POS and ERP platform for retail, food and manufacturing businesses in Kenya, Uganda and Rwanda. It combines multi-branch inventory and a Ksh ledger, an M-Pesa STK Push point of sale with KRA eTIMS receipts, recipe-driven production with batch quality control, and an Android workforce app. Plans start at Ksh 6,500 per month with a 14-day trial.

## Key pages
- [Home](${b}/): overview of the platform
- [Solutions](${b}/solutions): POS, Production, Workforce, Procurement, Finance and eTIMS, Auth
- [Industries](${b}/industries): bakeries, restaurants, retail chains, food manufacturing
- [Integrations](${b}/integrations): M-Pesa Daraja, KRA eTIMS, QuickBooks, Xero, Shopify, WooCommerce, WhatsApp, Slack, REST API
- [Pricing](${b}/pricing): Starter Ksh 6,500, Growth Ksh 18,500, Enterprise Ksh 45,000 per month
- [Blog](${b}/blogs): guides on M-Pesa reconciliation, eTIMS, stock transfers and production BOMs
- [Book a demo](${b}/demo)
- [Privacy Policy](${b}/privacy): data handling for Scace web, POS, ERP, and Android Workforce app

## Contact
info@scace.io, +254 712 409 419 (Nairobi)
`;
}
