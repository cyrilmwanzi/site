import {createFileRoute} from '@tanstack/react-router';
import {resolveRequestOrigin} from '@/lib/seo';
import {fetchBlogSlugs, fetchIndustrySlugs, fetchNoIndexRoutes} from '@/sanity/queries';
import {buildPublicSitemapEntries, buildSitemapXml} from '@/server/sitemap';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async ({request}) => {
        const origin = resolveRequestOrigin(request);
        const [blogSlugs, industrySlugs, excludedPaths] = await Promise.all([
          fetchBlogSlugs(),
          fetchIndustrySlugs(),
          fetchNoIndexRoutes(),
        ]);
        const xml = buildSitemapXml(
          origin,
          buildPublicSitemapEntries(blogSlugs, industrySlugs, excludedPaths),
        );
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
