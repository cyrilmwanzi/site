import {createFileRoute} from '@tanstack/react-router';
import {proxyReleaseAsset} from '@/server/releases';

export const Route = createFileRoute('/api/downloads/$tag/$filename')({
  server: {
    handlers: {
      GET: async ({params}) =>
        proxyReleaseAsset({
          tag: params.tag,
          filename: params.filename,
          method: 'GET',
        }),
      HEAD: async ({params}) =>
        proxyReleaseAsset({
          tag: params.tag,
          filename: params.filename,
          method: 'HEAD',
        }),
    },
  },
});
