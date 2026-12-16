import {createFileRoute} from '@tanstack/react-router';
import {getCanonicalBaseUrl} from '@/lib/seo';
import {fetchBlogSlugs, fetchIndustrySlugs} from '@/sanity/queries';
import {buildPublicSitemapEntries, buildSitemapXml} from '@/server/sitemap';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async ({request}) => {
        const origin = new URL(request.url).origin || getCanonicalBaseUrl();
        const [blogSlugs, industrySlugs] = await Promise.all([
          fetchBlogSlugs(),
          fetchIndustrySlugs(),
        ]);
        const xml = buildSitemapXml(origin, buildPublicSitemapEntries(blogSlugs, industrySlugs));
        return new Response(xml, {
          status: 200,
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      },
    },
  },
});
