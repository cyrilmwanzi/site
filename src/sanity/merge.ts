/**
 * Pure, dependency-free merge & link-validation helpers for Sanity CMS data.
 *
 * Sanity values win when present and non-empty; otherwise seed defaults are kept
 * field-by-field so editors never accidentally wipe out a live page with blanks.
 */

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isSafeHref(value: unknown): value is string {
  if (!isNonEmptyString(value)) {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) {
    // Reject protocol-relative URLs like "//evil.com"
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isExternalHref(href: string): boolean {
  return /^https:\/\//i.test(href.trim());
}

export function normalizeHref(value: unknown, fallback = ''): string {
  if (isSafeHref(value)) {
    return value.trim();
  }
  return isSafeHref(fallback) ? fallback.trim() : '';
}

export function pickString(value: unknown, fallback: string): string {
  return isNonEmptyString(value) ? value : fallback;
}

export function pickOptionalString(value: unknown, fallback?: string): string | undefined {
  return isNonEmptyString(value) ? value : fallback;
}

export function pickNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function pickBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function pickArray<T>(value: unknown, fallback: T[]): T[] {
  if (!Array.isArray(value) || value.length === 0) {
    return fallback;
  }
  return value as T[];
}

export function pickStringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) {
    return fallback;
  }
  const cleaned = value.filter(isNonEmptyString);
  return cleaned.length > 0 ? cleaned : fallback;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

/**
 * Recursively merges a partial Sanity document over a complete seed object.
 * - Strings: Sanity wins only if non-empty after trim.
 * - Arrays: Sanity wins only if non-empty array.
 * - Booleans: Sanity wins if `typeof === 'boolean'` (so `false` overrides `true`).
 * - Numbers: Sanity wins if finite number (so `0` is preserved).
 * - Plain objects: Merged field-by-field recursively.
 * - `null` / `undefined`: Keep seed value.
 */
export function mergeWithSeed<T>(seed: T, doc: unknown): T {
  if (!isPlainObject(seed) || !isPlainObject(doc)) {
    return seed;
  }

  const result: Record<string, unknown> = {...seed};

  for (const [key, rawValue] of Object.entries(doc)) {
    if (rawValue === undefined || rawValue === null) {
      continue;
    }

    const seedValue = result[key];

    if (typeof seedValue === 'string') {
      if (isNonEmptyString(rawValue)) {
        result[key] = rawValue;
      }
      continue;
    }

    if (typeof seedValue === 'boolean') {
      if (typeof rawValue === 'boolean') {
        result[key] = rawValue;
      }
      continue;
    }

    if (typeof seedValue === 'number') {
      if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
        result[key] = rawValue;
      }
      continue;
    }

    if (Array.isArray(seedValue)) {
      if (Array.isArray(rawValue) && rawValue.length > 0) {
        result[key] = rawValue;
      }
      continue;
    }

    if (isPlainObject(seedValue) && isPlainObject(rawValue)) {
      result[key] = mergeWithSeed(seedValue, rawValue);
      continue;
    }

    // Optional fields missing on seed: preserve non-empty strings/arrays or primitive values
    if (typeof rawValue === 'string') {
      if (isNonEmptyString(rawValue)) {
        result[key] = rawValue;
      }
    } else if (Array.isArray(rawValue)) {
      if (rawValue.length > 0) {
        result[key] = rawValue;
      }
    } else {
      result[key] = rawValue;
    }
  }

  return result as T;
}
