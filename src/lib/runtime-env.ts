export const PUBLIC_RUNTIME_ENV_KEYS = [
  'APP_URL',
  'VITE_SANITY_PROJECT_ID',
  'VITE_SANITY_DATASET',
  'VITE_SANITY_API_VERSION',
  'VITE_SENTRY_DSN',
  'VITE_POSTHOG_KEY',
  'VITE_POSTHOG_HOST',
] as const;

export type PublicRuntimeEnvKey = (typeof PUBLIC_RUNTIME_ENV_KEYS)[number];
export type PublicRuntimeEnv = Record<PublicRuntimeEnvKey, string>;

declare global {
  interface Window {
    scaceRuntimeEnv?: Partial<PublicRuntimeEnv>;
  }
}

let hydratedBrowserEnv: Partial<PublicRuntimeEnv> | null = null;

function readImportMetaEnv(key: string): string | undefined {
  if (typeof import.meta === 'undefined' || !import.meta.env) {
    return undefined;
  }
  const value = (import.meta.env as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : undefined;
}

function readNodeEnv(key: string): string | undefined {
  if (typeof process === 'undefined' || !process.env) {
    return undefined;
  }
  const value = process.env[key];
  return typeof value === 'string' ? value : undefined;
}

export function isUsableRuntimeUrl(value?: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'MY_APP_URL') return false;
  return /^https?:\/\/.+/.test(trimmed);
}

/**
 * Reads a public (non-secret) configuration value dynamically.
 * - On the server (SSR), container `process.env` always takes priority over build-time Vite values.
 * - On the client (browser), runtime env hydrated from the root SSR loader takes priority over
 *   build-time Vite replacements so pre-built Docker images honor container runtime overrides.
 */
export function getPublicEnv(key: PublicRuntimeEnvKey | string, fallback = ''): string {
  if (typeof window === 'undefined') {
    const nodeVal = readNodeEnv(key);
    if (typeof nodeVal === 'string') {
      const trimmed = nodeVal.trim();
      return trimmed || fallback;
    }
    const metaVal = readImportMetaEnv(key);
    if (typeof metaVal === 'string') {
      const trimmed = metaVal.trim();
      return trimmed || fallback;
    }
    return fallback;
  }

  if (hydratedBrowserEnv && Object.prototype.hasOwnProperty.call(hydratedBrowserEnv, key)) {
    const hydratedVal = hydratedBrowserEnv[key as PublicRuntimeEnvKey];
    const trimmed = typeof hydratedVal === 'string' ? hydratedVal.trim() : '';
    return trimmed || fallback;
  }

  const windowEnv = window.scaceRuntimeEnv;
  if (windowEnv && Object.prototype.hasOwnProperty.call(windowEnv, key)) {
    const winVal = windowEnv[key as PublicRuntimeEnvKey];
    const trimmed = typeof winVal === 'string' ? winVal.trim() : '';
    return trimmed || fallback;
  }

  const nodeVal = readNodeEnv(key);
  if (typeof nodeVal === 'string') {
    const trimmed = nodeVal.trim();
    return trimmed || fallback;
  }

  const metaVal = readImportMetaEnv(key);
  if (typeof metaVal === 'string') {
    const trimmed = metaVal.trim();
    return trimmed || fallback;
  }

  return fallback;
}

/**
 * Collects ONLY non-secret public runtime environment variables on the server
 * to pass down to the browser through TanStack Start's root loader.
 * Server secrets (SANITY_API_TOKEN, SENTRY_DSN, GEMINI_API_KEY) are never included.
 */
export function getServerPublicRuntimeEnv(): PublicRuntimeEnv {
  const rawAppUrl = (readNodeEnv('APP_URL') ?? readImportMetaEnv('APP_URL') ?? '').trim();
  const appUrl = isUsableRuntimeUrl(rawAppUrl) ? rawAppUrl.replace(/\/+$/, '') : '';

  const sanityProjectId = (
    readNodeEnv('VITE_SANITY_PROJECT_ID') ??
    readNodeEnv('SANITY_PROJECT_ID') ??
    readImportMetaEnv('VITE_SANITY_PROJECT_ID') ??
    ''
  ).trim();

  const sanityDataset =
    (
      readNodeEnv('VITE_SANITY_DATASET') ??
      readNodeEnv('SANITY_DATASET') ??
      readImportMetaEnv('VITE_SANITY_DATASET') ??
      ''
    ).trim() || 'production';

  const sanityApiVersion =
    (
      readNodeEnv('VITE_SANITY_API_VERSION') ??
      readImportMetaEnv('VITE_SANITY_API_VERSION') ??
      ''
    ).trim() || '2025-02-01';

  const sentryDsn = (
    readNodeEnv('VITE_SENTRY_DSN') ??
    readImportMetaEnv('VITE_SENTRY_DSN') ??
    ''
  ).trim();

  const posthogKey = (
    readNodeEnv('VITE_POSTHOG_KEY') ??
    readImportMetaEnv('VITE_POSTHOG_KEY') ??
    ''
  ).trim();

  const posthogHost =
    (readNodeEnv('VITE_POSTHOG_HOST') ?? readImportMetaEnv('VITE_POSTHOG_HOST') ?? '').trim() ||
    'https://us.i.posthog.com';

  return {
    APP_URL: appUrl,
    VITE_SANITY_PROJECT_ID: sanityProjectId,
    VITE_SANITY_DATASET: sanityDataset,
    VITE_SANITY_API_VERSION: sanityApiVersion,
    VITE_SENTRY_DSN: sentryDsn,
    VITE_POSTHOG_KEY: posthogKey,
    VITE_POSTHOG_HOST: posthogHost,
  };
}

export function hydrateRuntimePublicEnv(env: Partial<PublicRuntimeEnv> | null | undefined): void {
  if (!env || typeof window === 'undefined') {
    return;
  }
  hydratedBrowserEnv = {...hydratedBrowserEnv, ...env};
  window.scaceRuntimeEnv = {...hydratedBrowserEnv};
}

export function resetRuntimePublicEnv(): void {
  hydratedBrowserEnv = null;
  if (typeof window !== 'undefined') {
    delete window.scaceRuntimeEnv;
  }
}
