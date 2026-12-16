import {posthog} from 'posthog-js';
import {useEffect, useRef, type RefObject} from 'react';
import {getPublicEnv} from '@/lib/runtime-env';

let isPostHogInitialized = false;
let previousVisitedPath: string | null = null;
let routeEnteredTimestamp: number | null = null;
let navigationStepCounter = 0;

export function getRouteGroup(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname === '/pos') return 'product_pos';
  if (pathname === '/production') return 'product_production';
  if (pathname === '/erp') return 'product_erp';
  if (pathname === '/workforce') return 'product_workforce';
  if (pathname.startsWith('/industries')) return 'industry_playbooks';
  if (pathname === '/solutions' || pathname === '/integrations' || pathname === '/pricing') {
    return 'evaluation';
  }
  if (pathname === '/demo' || pathname === '/signup') return 'conversion';
  if (pathname === '/login') return 'auth';
  if (pathname.startsWith('/blogs')) return 'content';
  if (pathname.startsWith('/studio')) return 'cms_studio';
  return 'other';
}

export function getDeviceClass(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export function initPostHog(): void {
  if (typeof window === 'undefined' || isPostHogInitialized) return;

  const apiKey = getPublicEnv('VITE_POSTHOG_KEY');
  const apiHost = getPublicEnv('VITE_POSTHOG_HOST', 'https://us.i.posthog.com');

  if (!apiKey) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(
        '[PostHog] VITE_POSTHOG_KEY not configured. Running user flow tracking in development fallback mode.',
      );
    }
    return;
  }

  try {
    posthog.init(apiKey, {
      api_host: apiHost,
      person_profiles: 'always',
      capture_pageview: false,
      capture_pageleave: true,
      autocapture: true,
      persistence: 'localStorage+cookie',
    });
    isPostHogInitialized = true;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[PostHog] Failed to initialize:', err);
  }
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;

  const enrichedProperties = {
    route_path: window.location.pathname,
    route_group: getRouteGroup(window.location.pathname),
    device_class: getDeviceClass(),
    ...properties,
  };

  if (!isPostHogInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(`[PostHog Fallback Event: ${eventName}]`, enrichedProperties);
    }
    return;
  }

  posthog.capture(eventName, enrichedProperties);
}

export function trackPageView(url: string, properties?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;

  const now = Date.now();
  const nextPath =
    typeof properties?.path === 'string' ? properties.path : window.location.pathname;
  const previousPath = previousVisitedPath;
  const previousDwellMs =
    previousPath && routeEnteredTimestamp !== null
      ? Math.max(0, now - routeEnteredTimestamp)
      : null;

  if (previousPath && previousPath !== nextPath && previousDwellMs !== null) {
    trackEvent('user_movement_step', {
      from_path: previousPath,
      from_group: getRouteGroup(previousPath),
      to_path: nextPath,
      to_group: getRouteGroup(nextPath),
      dwell_ms: previousDwellMs,
      step_index: navigationStepCounter,
    });
  }

  if (previousPath !== nextPath) {
    navigationStepCounter += 1;
    previousVisitedPath = nextPath;
    routeEnteredTimestamp = now;
  }

  const pageViewPayload = {
    $current_url: url,
    from_path: previousPath,
    previous_dwell_ms: previousDwellMs,
    step_index: navigationStepCounter,
    route_group: getRouteGroup(nextPath),
    device_class: getDeviceClass(),
    viewport_width: window.innerWidth,
    ...properties,
  };

  if (!isPostHogInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(`[PostHog Fallback Pageview: ${url}]`, pageViewPayload);
    }
    return;
  }

  posthog.capture('$pageview', pageViewPayload);
}

export function flushCurrentRouteDwell(reason: 'pagehide' | 'visibilitychange'): void {
  if (typeof window === 'undefined' || !previousVisitedPath || routeEnteredTimestamp === null) {
    return;
  }
  const dwellMs = Math.max(0, Date.now() - routeEnteredTimestamp);
  if (dwellMs < 200) return;

  trackEvent('page_dwell_recorded', {
    path: previousVisitedPath,
    dwell_ms: dwellMs,
    reason,
    step_index: navigationStepCounter,
  });
}

export function trackNavigationClick(params: {
  label: string;
  destination: string;
  area: 'header' | 'mobile_drawer' | 'hero' | 'section' | 'footer' | 'cta_banner';
}): void {
  trackEvent('navigation_clicked', {
    label: params.label,
    destination: params.destination,
    area: params.area,
    from_path: typeof window !== 'undefined' ? window.location.pathname : undefined,
  });
}

export function useTrackSectionView(
  ref: RefObject<HTMLElement | null>,
  sectionId: string,
  sectionLabel: string,
): void {
  const trackedRef = useRef(false);

  useEffect(() => {
    trackedRef.current = false;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !trackedRef.current) {
          trackedRef.current = true;
          trackEvent('section_viewed', {
            section_id: sectionId,
            section_label: sectionLabel,
          });
          observer.disconnect();
        }
      },
      {threshold: 0.2},
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, sectionId, sectionLabel]);
}

export function identifyUser(distinctId: string, properties?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;

  if (!isPostHogInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(`[PostHog Fallback Identify: ${distinctId}]`, properties);
    }
    return;
  }

  posthog.identify(distinctId, properties);
}

export function resetUser(): void {
  if (typeof window === 'undefined') return;
  previousVisitedPath = null;
  routeEnteredTimestamp = null;
  navigationStepCounter = 0;
  if (isPostHogInitialized) {
    posthog.reset();
  }
}

export {posthog};
