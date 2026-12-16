import {getPublicEnv} from '@/lib/runtime-env';

export const sanityEnv = {
  get projectId(): string {
    return getPublicEnv('VITE_SANITY_PROJECT_ID') || getPublicEnv('SANITY_PROJECT_ID');
  },
  get dataset(): string {
    return getPublicEnv('VITE_SANITY_DATASET') || getPublicEnv('SANITY_DATASET') || 'production';
  },
  get apiVersion(): string {
    return getPublicEnv('VITE_SANITY_API_VERSION') || '2025-02-01';
  },
};

export function isSanityConfigured(): boolean {
  return Boolean(sanityEnv.projectId && /^[a-z0-9-]+$/.test(sanityEnv.projectId));
}
