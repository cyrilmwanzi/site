import {posthog} from 'posthog-js';

let isPostHogInitialized = false;

export function initPostHog(): void {
  if (typeof window === 'undefined' || isPostHogInitialized) return;

  const apiKey = import.meta.env.VITE_POSTHOG_KEY;
  const apiHost = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';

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
      person_profiles: 'identified_only',
      capture_pageview: false,
      capture_pageleave: true,
      autocapture: true,
    });
    isPostHogInitialized = true;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[PostHog] Failed to initialize:', err);
  }
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;

  if (!isPostHogInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(`[PostHog Fallback Event: ${eventName}]`, properties);
    }
    return;
  }

  posthog.capture(eventName, properties);
}

export function trackPageView(url: string, properties?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;

  if (!isPostHogInitialized) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(`[PostHog Fallback Pageview: ${url}]`, properties);
    }
    return;
  }

  posthog.capture('$pageview', {
    $current_url: url,
    ...properties,
  });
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
  if (isPostHogInitialized) {
    posthog.reset();
  }
}

export {posthog};
