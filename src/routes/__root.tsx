import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useLocation,
} from '@tanstack/react-router';
import {MotionConfig} from 'motion/react';
import {type ReactNode, useEffect} from 'react';
import appCss from '@/styles/app.css?url';
import {hydrateRuntimePublicEnv} from '@/lib/runtime-env';
import {Sentry, addBreadcrumb, captureException, initSentry} from '@/lib/sentry';
import {flushCurrentRouteDwell, initPostHog, trackPageView} from '@/lib/posthog';
import {getPublicRuntimeEnvFn} from '@/server/cms.functions';

export const Route = createRootRoute({
  loader: () => getPublicRuntimeEnvFn(),
  head: () => ({
    meta: [
      {charSet: 'utf-8'},
      {name: 'viewport', content: 'width=device-width, initial-scale=1'},
      {title: 'Scace — One Platform to Run Your Business & Team'},
      {
        name: 'description',
        content:
          'Unify multi-branch inventory, M-Pesa-native POS registers, recipe-driven manufacturing, and Android shift rosters in one real-time platform.',
      },
      {name: 'theme-color', content: '#12372A'},
    ],
    links: [
      {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
      {rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png'},
      {rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png'},
      {rel: 'icon', href: '/favicon.ico', sizes: 'any'},
      {rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png'},
      {rel: 'stylesheet', href: appCss},
      {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
      {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous'},
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Source+Code+Pro:wght@500&display=swap',
      },
    ],
  }),
  component: RootComponent,
  errorComponent: RouteErrorFallback,
  notFoundComponent: NotFoundPage,
});

function RootComponent() {
  const runtimeEnv = Route.useLoaderData();
  if (runtimeEnv) {
    hydrateRuntimePublicEnv(runtimeEnv);
  }
  const location = useLocation();

  useEffect(() => {
    if (runtimeEnv) {
      hydrateRuntimePublicEnv(runtimeEnv);
    }
    initSentry();
    initPostHog();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushCurrentRouteDwell('visibilitychange');
      }
    };
    const handlePageHide = () => {
      flushCurrentRouteDwell('pagehide');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [runtimeEnv]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = window.location.href;
      trackPageView(url, {
        path: location.pathname,
        search: location.search,
      });
      addBreadcrumb({
        category: 'navigation',
        message: `Navigated to ${location.pathname}`,
        level: 'info',
        data: {
          path: location.pathname,
          search: location.search,
        },
      });
    }
  }, [location.pathname, location.search]);

  return (
    <RootDocument>
      <MotionConfig reducedMotion="user">
        <Sentry.ErrorBoundary fallback={SentryFallback}>
          <Outlet />
        </Sentry.ErrorBoundary>
      </MotionConfig>
    </RootDocument>
  );
}

function SentryFallback({error, resetError}: {error: unknown; resetError: () => void}) {
  return <RouteErrorFallback error={error} reset={resetError} />;
}

function RootDocument({children}: Readonly<{children: ReactNode}>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-brand-surface text-brand-ink font-body antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RouteErrorFallback({error, reset}: {error: unknown; reset: () => void}) {
  useEffect(() => {
    captureException(error, {
      route: typeof window !== 'undefined' ? window.location.pathname : 'ssr',
      location: typeof window !== 'undefined' ? window.location.href : undefined,
    });
  }, [error]);

  const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
  return (
    <div className="bg-brand-surface-sage hero-grid flex min-h-screen items-center justify-center px-6">
      <div className="bg-brand-surface border-brand-border flex w-full max-w-md flex-col items-center gap-4 rounded-lg border p-8 text-center">
        <span className="text-mono-sm text-brand-forest font-mono uppercase">
          SCACE · WORKSPACE RECOVERY
        </span>
        <h1 className="font-headline text-headline-md text-brand-ink">
          Something interrupted this view
        </h1>
        <p className="font-body text-body-sm text-brand-ink-muted">{message}</p>
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md rounded-sm px-5 py-2.5"
          >
            Retry View
          </button>
          <Link
            to="/"
            className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-sage font-label text-label-md rounded-sm border px-5 py-2.5"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="bg-brand-surface-sage hero-grid flex min-h-screen items-center justify-center px-6">
      <div className="bg-brand-surface border-brand-border flex w-full max-w-md flex-col items-center gap-4 rounded-lg border p-8 text-center">
        <span className="text-mono-sm text-brand-forest font-mono">404 · ROUTE NOT FOUND</span>
        <h1 className="font-headline text-headline-md text-brand-ink">
          We couldn&apos;t locate that Scace workspace page
        </h1>
        <p className="font-body text-body-sm text-brand-ink-muted">
          Return to the home overview or browse the Scace solutions suite.
        </p>
        <div className="flex items-center gap-3 pt-2">
          <Link
            to="/"
            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md rounded-sm px-5 py-2.5"
          >
            Back to Home
          </Link>
          <Link
            to="/solutions"
            className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-sage font-label text-label-md rounded-sm border px-5 py-2.5"
          >
            Solutions
          </Link>
        </div>
      </div>
    </div>
  );
}
