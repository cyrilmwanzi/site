import {createFileRoute} from '@tanstack/react-router';
import {resolveRequestOrigin} from '@/lib/seo';
import {buildRobotsTxt} from '@/server/sitemap';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async ({request}) => {
        const origin = resolveRequestOrigin(request);
        return new Response(buildRobotsTxt(origin), {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      },
    },
  },
});
