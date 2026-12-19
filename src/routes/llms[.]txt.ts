import {createFileRoute} from '@tanstack/react-router';
import {resolveRequestOrigin} from '@/lib/seo';
import {buildLlmsTxt} from '@/server/sitemap';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async ({request}) =>
        new Response(buildLlmsTxt(resolveRequestOrigin(request)), {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        }),
    },
  },
});
