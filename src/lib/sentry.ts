import * as Sentry from '@sentry/react';
import {getPublicEnv} from '@/lib/runtime-env';

let isSentryInitialized = false;

export function initSentry(): void {
  if (isSentryInitialized) return;

  const dsn =
    typeof window !== 'undefined'
      ? getPublicEnv('VITE_SENTRY_DSN')
      : (typeof process !== 'undefined' ? process.env?.SENTRY_DSN?.trim() : '') ||
        getPublicEnv('VITE_SENTRY_DSN');

  if (!dsn) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info('[Sentry] VITE_SENTRY_DSN not configured. Local fallback logger active.');
    }
    return;
  }

  try {
    Sentry.init({
      dsn,
      environment:
        (typeof process !== 'undefined' ? process.env?.NODE_ENV : undefined) ||
        import.meta.env.MODE ||
        'production',
      tracesSampleRate: 1.0,
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
      integrations: [Sentry.browserTracingIntegration()],
      beforeSend(event) {
        if (event.request?.headers) {
          delete event.request.headers['authorization'];
          delete event.request.headers['cookie'];
        }
        return event;
      },
    });
    isSentryInitialized = true;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[Sentry] Failed to initialize:', err);
  }
}

export function captureException(
  error: unknown,
  context?: Record<string, unknown>,
): string | undefined {
  if (!isSentryInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[Sentry Fallback Error]', error, context);
    }
    return undefined;
  }
  return Sentry.captureException(error, {
    extra: context,
  });
}

export function captureMessage(
  message: string,
  level: Sentry.SeverityLevel = 'info',
  context?: Record<string, unknown>,
): string | undefined {
  if (!isSentryInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn(`[Sentry Fallback ${level}]`, message, context);
    }
    return undefined;
  }
  return Sentry.captureMessage(message, {
    level,
    extra: context,
  });
}

export function addBreadcrumb(breadcrumb: Sentry.Breadcrumb): void {
  if (isSentryInitialized) {
    Sentry.addBreadcrumb(breadcrumb);
  }
}

export function setSentryUser(user: {id?: string; email?: string; username?: string} | null): void {
  if (isSentryInitialized) {
    Sentry.setUser(user);
  }
}

export {Sentry};
