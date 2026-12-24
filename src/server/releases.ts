import type {
  AndroidAppRelease,
  GitHubAppReleasesPayload,
  PosAppRelease,
  ReleaseAssetItem,
} from '@/lib/types';

export const DEFAULT_GITHUB_RELEASES_REPO = 'cyrilmwanzi/erpm';
const GITHUB_API_VERSION = '2022-11-28';
const CACHE_TTL_MS = 10 * 60 * 1000;
const REFRESH_COOLDOWN_MS = 30 * 1000;
const API_TIMEOUT_MS = 5000;
const DOWNLOAD_CONNECT_TIMEOUT_MS = 15000;

const SAFE_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const SAFE_SEGMENT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,127}$/;
const ALLOWED_REDIRECT_HOSTS = new Set([
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);

interface GitHubApiAsset {
  id?: number;
  name?: string;
  size?: number;
  digest?: string | null;
  url?: string;
  browser_download_url?: string;
}

export interface GitHubApiRelease {
  id?: number;
  tag_name?: string;
  name?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  html_url?: string;
  assets?: GitHubApiAsset[];
}

export interface ServerReleaseAssetEntry {
  id: number | null;
  name: string;
  tagName: string;
  sizeBytes: number;
  assetApiUrl?: string;
  browserDownloadUrl?: string;
}

interface ReleasesCacheState {
  key: string;
  expiresAt: number;
  lastFetchedAt: number;
  payload: GitHubAppReleasesPayload;
  assetIndex: Map<string, ServerReleaseAssetEntry>;
}

let cachedState: ReleasesCacheState | null = null;

export function getGitHubReleasesRepo(): string {
  const raw = typeof process !== 'undefined' ? process.env.GITHUB_RELEASES_REPO?.trim() : undefined;
  if (raw && SAFE_REPO_PATTERN.test(raw) && !raw.includes('..')) {
    return raw;
  }
  return DEFAULT_GITHUB_RELEASES_REPO;
}

export function getGitHubReleasesToken(): string | undefined {
  if (typeof process === 'undefined') {
    return undefined;
  }
  const token = (process.env.GITHUB_RELEASES_TOKEN || process.env.GITHUB_TOKEN || '').trim();
  return token.length > 0 ? token : undefined;
}

function getGitHubReleasesApiUrl(repo: string): string {
  return `https://api.github.com/repos/${repo}/releases?per_page=15`;
}

function buildGitHubApiHeaders(accept: string, token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: accept,
    'User-Agent': 'scace-operations-site',
    'X-GitHub-Api-Version': GITHUB_API_VERSION,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function isSafeReleaseSegment(segment?: string | null): segment is string {
  if (!segment || typeof segment !== 'string') {
    return false;
  }
  if (segment.includes('..') || segment.includes('/') || segment.includes('\\')) {
    return false;
  }
  return SAFE_SEGMENT_PATTERN.test(segment);
}

export function buildProxyDownloadPath(tagName: string, filename: string): string {
  if (!isSafeReleaseSegment(tagName) || !isSafeReleaseSegment(filename)) {
    return '/downloads';
  }
  return `/api/downloads/${encodeURIComponent(tagName)}/${encodeURIComponent(filename)}`;
}

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '—';
  }
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

function getAssetContentType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.apk')) return 'application/vnd.android.package-archive';
  if (lower.endsWith('.sha256')) return 'text/plain; charset=utf-8';
  if (lower.endsWith('.exe')) return 'application/vnd.microsoft.portable-executable';
  if (lower.endsWith('.msi')) return 'application/x-msi';
  if (lower.endsWith('.dmg')) return 'application/x-apple-diskimage';
  if (lower.endsWith('.deb')) return 'application/vnd.debian.binary-package';
  if (lower.endsWith('.rpm')) return 'application/x-rpm';
  if (lower.endsWith('.tar.gz')) return 'application/gzip';
  return 'application/octet-stream';
}

export function isTrustedGitHubUrl(
  url?: string | null,
  repo: string = getGitHubReleasesRepo(),
): url is string {
  if (!url || typeof url !== 'string') {
    return false;
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return false;
    }
    if (parsed.port && parsed.port !== '443') {
      return false;
    }
    if (parsed.hostname === 'github.com' && parsed.pathname.startsWith(`/${repo}/`)) {
      return true;
    }
    if (parsed.hostname === 'api.github.com' && parsed.pathname.startsWith(`/repos/${repo}/`)) {
      return true;
    }
    if (ALLOWED_REDIRECT_HOSTS.has(parsed.hostname)) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function isTrustedAssetRedirectUrl(
  url?: string | null,
  repo: string = getGitHubReleasesRepo(),
): url is string {
  if (!url || typeof url !== 'string') {
    return false;
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return false;
    }
    if (parsed.port && parsed.port !== '443') {
      return false;
    }
    if (ALLOWED_REDIRECT_HOSTS.has(parsed.hostname)) {
      return true;
    }
    if (parsed.hostname === 'github.com' && parsed.pathname.startsWith(`/${repo}/`)) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function cleanSha256(digest?: string | null): string | undefined {
  if (!digest) return undefined;
  const cleaned = digest.replace(/^sha256:/i, '').trim();
  return /^[a-f0-9]{64}$/i.test(cleaned) ? cleaned : undefined;
}

function isValidAssetSource(asset: GitHubApiAsset, repo: string): boolean {
  const hasNumericId = typeof asset.id === 'number' && Number.isInteger(asset.id) && asset.id > 0;
  const hasTrustedApiUrl = isTrustedGitHubUrl(asset.url, repo);
  const hasTrustedBrowserUrl = isTrustedGitHubUrl(asset.browser_download_url, repo);
  return hasTrustedBrowserUrl || hasTrustedApiUrl || (hasNumericId && !asset.browser_download_url);
}

function toServerAssetEntry(
  asset: GitHubApiAsset,
  tagName: string,
  repo: string,
): ServerReleaseAssetEntry | null {
  const name = asset.name?.trim();
  if (!name || !isSafeReleaseSegment(name) || !isSafeReleaseSegment(tagName)) {
    return null;
  }

  const numericId =
    typeof asset.id === 'number' && Number.isInteger(asset.id) && asset.id > 0 ? asset.id : null;
  const assetApiUrl = isTrustedGitHubUrl(asset.url, repo)
    ? asset.url
    : numericId
      ? `https://api.github.com/repos/${repo}/releases/assets/${numericId}`
      : undefined;
  const browserDownloadUrl = isTrustedGitHubUrl(asset.browser_download_url, repo)
    ? asset.browser_download_url
    : undefined;

  if (!assetApiUrl && !browserDownloadUrl) {
    return null;
  }

  return {
    id: numericId,
    name,
    tagName,
    sizeBytes: typeof asset.size === 'number' && Number.isFinite(asset.size) ? asset.size : 0,
    assetApiUrl,
    browserDownloadUrl,
  };
}

export const FALLBACK_ANDROID_RELEASE: AndroidAppRelease = {
  tagName: 'v1.2.4',
  releaseName: 'Scace v1.2.4',
  publishedAt: '2026-12-18T12:40:57Z',
  releaseUrl: '/downloads#android',
  apk: {
    id: 'fallback-android-apk',
    name: 'scace-v1.2.4.apk',
    label: 'Android APK Package (.apk)',
    platform: 'android',
    architecture: 'Android 8.0+ (arm64 / universal)',
    extension: '.apk',
    sizeBytes: 31471723,
    sizeLabel: '30.0 MB',
    downloadUrl: buildProxyDownloadPath('v1.2.4', 'scace-v1.2.4.apk'),
    sha256: 'ba58208b535cae8cbe360911a10826db5fe1fa1454d74d39e20a40369648dc9d',
    checksumFileUrl: buildProxyDownloadPath('v1.2.4', 'scace-v1.2.4.apk.sha256'),
    recommended: true,
  },
};

export const FALLBACK_POS_RELEASE: PosAppRelease = {
  tagName: 'v1.2.3',
  releaseName: 'Scace v1.2.3',
  appVersion: '4.12.0',
  publishedAt: '2026-12-14T12:59:01Z',
  releaseUrl: '/downloads#pos',
  installers: [
    {
      id: 'fallback-pos-win-exe',
      name: 'Scace.POS_4.12.0_x64-setup.exe',
      label: 'Windows Setup (.exe)',
      platform: 'windows',
      architecture: 'Windows 10/11 (x64)',
      extension: '.exe',
      sizeBytes: 5774467,
      sizeLabel: '5.5 MB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'Scace.POS_4.12.0_x64-setup.exe'),
      recommended: true,
    },
    {
      id: 'fallback-pos-win-msi',
      name: 'Scace.POS_4.12.0_x64_en-US.msi',
      label: 'Windows Enterprise MSI (.msi)',
      platform: 'windows',
      architecture: 'Windows 10/11 (x64)',
      extension: '.msi',
      sizeBytes: 7950336,
      sizeLabel: '7.6 MB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'Scace.POS_4.12.0_x64_en-US.msi'),
    },
    {
      id: 'fallback-pos-mac-dmg',
      name: 'Scace.POS_4.12.0_universal.dmg',
      label: 'macOS Universal (.dmg)',
      platform: 'macos',
      architecture: 'Apple Silicon & Intel',
      extension: '.dmg',
      sizeBytes: 16122569,
      sizeLabel: '15.4 MB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'Scace.POS_4.12.0_universal.dmg'),
      recommended: true,
    },
    {
      id: 'fallback-pos-linux-deb',
      name: 'Scace.POS_4.12.0_amd64.deb',
      label: 'Debian / Ubuntu (.deb)',
      platform: 'linux',
      architecture: 'Linux amd64',
      extension: '.deb',
      sizeBytes: 9212730,
      sizeLabel: '8.8 MB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'Scace.POS_4.12.0_amd64.deb'),
      recommended: true,
    },
    {
      id: 'fallback-pos-linux-appimage',
      name: 'Scace.POS_4.12.0_amd64.AppImage',
      label: 'Portable AppImage (.AppImage)',
      platform: 'linux',
      architecture: 'Linux amd64',
      extension: '.AppImage',
      sizeBytes: 88812024,
      sizeLabel: '84.7 MB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'Scace.POS_4.12.0_amd64.AppImage'),
    },
    {
      id: 'fallback-pos-linux-rpm',
      name: 'Scace.POS-4.12.0-1.x86_64.rpm',
      label: 'Fedora / RHEL (.rpm)',
      platform: 'linux',
      architecture: 'Linux x86_64',
      extension: '.rpm',
      sizeBytes: 9217886,
      sizeLabel: '8.8 MB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'Scace.POS-4.12.0-1.x86_64.rpm'),
    },
    {
      id: 'fallback-pos-web',
      name: 'scace-pos-web.tar.gz',
      label: 'Web Terminal Archive (.tar.gz)',
      platform: 'web',
      architecture: 'Static Bundle',
      extension: '.tar.gz',
      sizeBytes: 892253,
      sizeLabel: '871 KB',
      downloadUrl: buildProxyDownloadPath('v1.2.3', 'scace-pos-web.tar.gz'),
    },
  ],
};

export const FALLBACK_APP_RELEASES: GitHubAppReleasesPayload = {
  repository: 'Scace Releases',
  releasesUrl: '/downloads#releases',
  source: 'fallback-snapshot',
  fetchedAt: '2026-12-18T12:40:57Z',
  android: FALLBACK_ANDROID_RELEASE,
  pos: FALLBACK_POS_RELEASE,
  recentTags: [
    {
      tagName: 'v1.2.4',
      publishedAt: '2026-12-18T12:40:57Z',
      releaseUrl: '/downloads#android',
      hasAndroid: true,
      hasPos: false,
    },
    {
      tagName: 'v1.2.3',
      publishedAt: '2026-12-14T12:59:01Z',
      releaseUrl: '/downloads#pos',
      hasAndroid: true,
      hasPos: true,
    },
    {
      tagName: 'v1.2.2',
      publishedAt: '2026-12-14T09:29:10Z',
      releaseUrl: '/downloads#releases',
      hasAndroid: true,
      hasPos: true,
    },
  ],
};

function findAndroidApkAsset(
  release: GitHubApiRelease,
  tagName: string,
  repo: string,
  assetIndex: Map<string, ServerReleaseAssetEntry>,
): ReleaseAssetItem | null {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const apkAsset = assets.find(
    (asset) =>
      typeof asset.name === 'string' &&
      isSafeReleaseSegment(asset.name) &&
      /^scace-.*\.apk$/i.test(asset.name) &&
      isValidAssetSource(asset, repo),
  );
  if (!apkAsset || !apkAsset.name) {
    return null;
  }

  const apkEntry = toServerAssetEntry(apkAsset, tagName, repo);
  if (!apkEntry) {
    return null;
  }
  assetIndex.set(`${tagName}/${apkEntry.name}`, apkEntry);

  const shaAsset = assets.find(
    (asset) =>
      typeof asset.name === 'string' &&
      isSafeReleaseSegment(asset.name) &&
      asset.name.toLowerCase() === `${apkAsset.name!.toLowerCase()}.sha256` &&
      isValidAssetSource(asset, repo),
  );

  let checksumFileUrl: string | undefined;
  if (shaAsset) {
    const shaEntry = toServerAssetEntry(shaAsset, tagName, repo);
    if (shaEntry) {
      assetIndex.set(`${tagName}/${shaEntry.name}`, shaEntry);
      checksumFileUrl = buildProxyDownloadPath(tagName, shaEntry.name);
    }
  }

  const sizeBytes = apkEntry.sizeBytes;

  return {
    id: String(apkAsset.id ?? apkEntry.name),
    name: apkEntry.name,
    label: 'Android APK Package (.apk)',
    platform: 'android',
    architecture: 'Android 8.0+ (arm64 / universal)',
    extension: '.apk',
    sizeBytes,
    sizeLabel: formatByteSize(sizeBytes),
    downloadUrl: buildProxyDownloadPath(tagName, apkEntry.name),
    sha256: cleanSha256(apkAsset.digest),
    checksumFileUrl,
    recommended: true,
  };
}

function classifyPosAsset(
  asset: GitHubApiAsset,
  tagName: string,
  repo: string,
  assetIndex: Map<string, ServerReleaseAssetEntry>,
): ReleaseAssetItem | null {
  const name = asset.name?.trim();
  if (!name || !isSafeReleaseSegment(name) || !isValidAssetSource(asset, repo)) {
    return null;
  }

  let descriptor: Omit<
    ReleaseAssetItem,
    'id' | 'name' | 'sizeBytes' | 'sizeLabel' | 'downloadUrl' | 'sha256'
  > | null = null;

  if (/^Scace\.POS_.*setup\.exe$/i.test(name)) {
    descriptor = {
      label: 'Windows Setup (.exe)',
      platform: 'windows',
      architecture: 'Windows 10/11 (x64)',
      extension: '.exe',
      recommended: true,
    };
  } else if (/^Scace\.POS_.*\.msi$/i.test(name)) {
    descriptor = {
      label: 'Windows Enterprise MSI (.msi)',
      platform: 'windows',
      architecture: 'Windows 10/11 (x64)',
      extension: '.msi',
    };
  } else if (/^Scace\.POS_.*\.dmg$/i.test(name)) {
    descriptor = {
      label: 'macOS Universal (.dmg)',
      platform: 'macos',
      architecture: 'Apple Silicon & Intel',
      extension: '.dmg',
      recommended: true,
    };
  } else if (/^Scace\.POS_.*\.deb$/i.test(name)) {
    descriptor = {
      label: 'Debian / Ubuntu (.deb)',
      platform: 'linux',
      architecture: 'Linux amd64',
      extension: '.deb',
      recommended: true,
    };
  } else if (/^Scace\.POS_.*\.AppImage$/i.test(name)) {
    descriptor = {
      label: 'Portable AppImage (.AppImage)',
      platform: 'linux',
      architecture: 'Linux amd64',
      extension: '.AppImage',
    };
  } else if (/^Scace\.POS-.*\.rpm$/i.test(name)) {
    descriptor = {
      label: 'Fedora / RHEL (.rpm)',
      platform: 'linux',
      architecture: 'Linux x86_64',
      extension: '.rpm',
    };
  } else if (/^scace-pos-web\.tar\.gz$/i.test(name)) {
    descriptor = {
      label: 'Web Terminal Archive (.tar.gz)',
      platform: 'web',
      architecture: 'Static Bundle',
      extension: '.tar.gz',
    };
  }

  if (!descriptor) {
    return null;
  }

  const entry = toServerAssetEntry(asset, tagName, repo);
  if (!entry) {
    return null;
  }
  assetIndex.set(`${tagName}/${entry.name}`, entry);

  return {
    id: String(asset.id ?? entry.name),
    name: entry.name,
    sizeBytes: entry.sizeBytes,
    sizeLabel: formatByteSize(entry.sizeBytes),
    downloadUrl: buildProxyDownloadPath(tagName, entry.name),
    sha256: cleanSha256(asset.digest),
    ...descriptor,
  };
}

function extractPosVersion(installers: ReleaseAssetItem[], fallbackTag: string): string {
  for (const installer of installers) {
    const match = installer.name.match(/Scace\.POS[_-](\d+\.\d+\.\d+)/i);
    if (match?.[1]) {
      return match[1];
    }
  }
  return fallbackTag.replace(/^v/i, '');
}

const PLATFORM_ORDER: Record<ReleaseAssetItem['platform'], number> = {
  windows: 0,
  macos: 1,
  linux: 2,
  web: 3,
  android: 4,
};

function parseReleasesInternal(
  rawReleases: GitHubApiRelease[],
  fetchedAt: string,
  repo: string,
): {payload: GitHubAppReleasesPayload; assetIndex: Map<string, ServerReleaseAssetEntry>} {
  const validReleases = (Array.isArray(rawReleases) ? rawReleases : []).filter(
    (rel) =>
      rel &&
      !rel.draft &&
      !rel.prerelease &&
      typeof rel.tag_name === 'string' &&
      isSafeReleaseSegment(rel.tag_name),
  );

  let latestAndroid: AndroidAppRelease | null = null;
  let latestPos: PosAppRelease | null = null;
  const assetIndex = new Map<string, ServerReleaseAssetEntry>();
  const recentTags: GitHubAppReleasesPayload['recentTags'] = [];

  for (const rel of validReleases) {
    const tagName = rel.tag_name!;
    const releaseName = rel.name?.trim() || `Scace ${tagName}`;
    const publishedAt = rel.published_at || fetchedAt;

    const apk = findAndroidApkAsset(rel, tagName, repo, assetIndex);
    const installers = (Array.isArray(rel.assets) ? rel.assets : [])
      .map((asset) => classifyPosAsset(asset, tagName, repo, assetIndex))
      .filter((item): item is ReleaseAssetItem => Boolean(item))
      .sort((a, b) => {
        const orderDiff = PLATFORM_ORDER[a.platform] - PLATFORM_ORDER[b.platform];
        if (orderDiff !== 0) return orderDiff;
        if (a.recommended && !b.recommended) return -1;
        if (!a.recommended && b.recommended) return 1;
        return a.name.localeCompare(b.name);
      });

    if (apk && !latestAndroid) {
      latestAndroid = {
        tagName,
        releaseName,
        publishedAt,
        releaseUrl: '/downloads#android',
        apk,
      };
    }

    if (installers.length > 0 && !latestPos) {
      latestPos = {
        tagName,
        releaseName,
        appVersion: extractPosVersion(installers, tagName),
        publishedAt,
        releaseUrl: '/downloads#pos',
        installers,
      };
    }

    if ((apk || installers.length > 0) && recentTags.length < 5) {
      recentTags.push({
        tagName,
        publishedAt,
        releaseUrl: installers.length > 0 ? '/downloads#pos' : '/downloads#android',
        hasAndroid: Boolean(apk),
        hasPos: installers.length > 0,
      });
    }
  }

  return {
    payload: {
      repository: 'Scace Releases',
      releasesUrl: '/downloads#releases',
      source: latestAndroid || latestPos ? 'github-live' : 'fallback-snapshot',
      fetchedAt,
      android: latestAndroid ?? FALLBACK_ANDROID_RELEASE,
      pos: latestPos ?? FALLBACK_POS_RELEASE,
      recentTags: recentTags.length > 0 ? recentTags : FALLBACK_APP_RELEASES.recentTags,
    },
    assetIndex,
  };
}

export function parseGitHubReleasesPayload(
  rawReleases: GitHubApiRelease[],
  fetchedAt = new Date().toISOString(),
  repo: string = getGitHubReleasesRepo(),
): GitHubAppReleasesPayload {
  return parseReleasesInternal(rawReleases, fetchedAt, repo).payload;
}

async function fetchReleasesState(
  options: {forceRefresh?: boolean; fetchImpl?: typeof fetch; respectCooldown?: boolean} = {},
): Promise<ReleasesCacheState | null> {
  const repo = getGitHubReleasesRepo();
  const token = getGitHubReleasesToken();
  const cacheKey = `${repo}|${token ? 'auth' : 'anon'}`;
  const now = Date.now();

  if (cachedState && cachedState.key !== cacheKey) {
    cachedState = null;
  }

  if (!options.forceRefresh && cachedState && cachedState.expiresAt > now) {
    return cachedState;
  }

  if (
    options.forceRefresh &&
    options.respectCooldown &&
    cachedState &&
    now - cachedState.lastFetchedAt < REFRESH_COOLDOWN_MS
  ) {
    return cachedState;
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return cachedState;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetchFn(getGitHubReleasesApiUrl(repo), {
      headers: buildGitHubApiHeaders('application/vnd.github+json', token),
      signal: controller.signal,
    });

    if (!response.ok) {
      return cachedState;
    }

    const json = (await response.json()) as GitHubApiRelease[];
    if (!Array.isArray(json) || json.length === 0) {
      return cachedState;
    }

    const parsed = parseReleasesInternal(json, new Date(now).toISOString(), repo);
    cachedState = {
      key: cacheKey,
      expiresAt: now + CACHE_TTL_MS,
      lastFetchedAt: now,
      payload: parsed.payload,
      assetIndex: parsed.assetIndex,
    };
    return cachedState;
  } catch {
    return cachedState;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchLatestAppReleases(
  options: {forceRefresh?: boolean; fetchImpl?: typeof fetch} = {},
): Promise<GitHubAppReleasesPayload> {
  const state = await fetchReleasesState(options);
  return state?.payload ?? FALLBACK_APP_RELEASES;
}

function jsonErrorResponse(status: number, message: string): Response {
  return new Response(JSON.stringify({error: message}), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isRedirectStatus(status: number): boolean {
  return status === 301 || status === 302 || status === 303 || status === 307 || status === 308;
}

function sanitizeContentLength(raw: string | null, fallbackBytes: number): string | null {
  if (raw && /^\d+$/.test(raw.trim()) && Number(raw.trim()) > 0) {
    return raw.trim();
  }
  if (Number.isFinite(fallbackBytes) && fallbackBytes > 0) {
    return String(Math.floor(fallbackBytes));
  }
  return null;
}

export async function proxyReleaseAsset(params: {
  tag: string;
  filename: string;
  method?: string;
  fetchImpl?: typeof fetch;
}): Promise<Response> {
  const {tag, filename} = params;
  const method = (params.method || 'GET').toUpperCase();

  if (method !== 'GET' && method !== 'HEAD') {
    return jsonErrorResponse(405, 'Method not allowed.');
  }

  if (!isSafeReleaseSegment(tag) || !isSafeReleaseSegment(filename)) {
    return jsonErrorResponse(400, 'Invalid download request.');
  }

  const fetchFn = params.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return jsonErrorResponse(503, 'Download service is temporarily unavailable.');
  }

  const repo = getGitHubReleasesRepo();
  const token = getGitHubReleasesToken();
  const assetKey = `${tag}/${filename}`;

  let state = await fetchReleasesState({fetchImpl: fetchFn});
  let entry = state?.assetIndex.get(assetKey);

  if (!entry) {
    state = await fetchReleasesState({
      forceRefresh: true,
      respectCooldown: true,
      fetchImpl: fetchFn,
    });
    entry = state?.assetIndex.get(assetKey);
  }

  if (!entry) {
    return jsonErrorResponse(404, 'Requested installer could not be found.');
  }

  const primaryUrl = entry.assetApiUrl ?? entry.browserDownloadUrl;
  if (!primaryUrl || !isTrustedGitHubUrl(primaryUrl, repo)) {
    return jsonErrorResponse(502, 'Download source is unavailable.');
  }

  const controller = new AbortController();
  const connectTimeout = setTimeout(() => controller.abort(), DOWNLOAD_CONNECT_TIMEOUT_MS);

  try {
    const initialRes = await fetchFn(primaryUrl, {
      method: 'GET',
      headers: buildGitHubApiHeaders('application/octet-stream', token),
      redirect: 'manual',
      signal: controller.signal,
    });

    let upstreamRes = initialRes;

    if (isRedirectStatus(initialRes.status)) {
      const location = initialRes.headers.get('location');
      // Release any body attached to the redirect response before following manually.
      try {
        await initialRes.body?.cancel();
      } catch {
        // Ignore cancel errors on redirect bodies.
      }

      if (!isTrustedAssetRedirectUrl(location, repo)) {
        return jsonErrorResponse(502, 'Download could not be verified from upstream.');
      }

      // Never forward Authorization credentials to the redirected CDN host.
      upstreamRes = await fetchFn(location, {
        method: 'GET',
        headers: {
          'User-Agent': 'scace-operations-site',
        },
        redirect: 'error',
        signal: controller.signal,
      });
    }

    if (!upstreamRes.ok) {
      try {
        await upstreamRes.body?.cancel();
      } catch {
        // Ignore body cancel errors.
      }
      if (upstreamRes.status === 404) {
        return jsonErrorResponse(404, 'Requested installer could not be found.');
      }
      return jsonErrorResponse(502, 'Unable to download the requested installer right now.');
    }

    clearTimeout(connectTimeout);

    const headers = new Headers();
    headers.set('Content-Type', getAssetContentType(entry.name));
    headers.set('Content-Disposition', `attachment; filename="${entry.name}"`);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Cache-Control', 'private, max-age=300');

    const contentLength = sanitizeContentLength(
      upstreamRes.headers.get('content-length'),
      entry.sizeBytes,
    );
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    if (method === 'HEAD') {
      try {
        await upstreamRes.body?.cancel();
      } catch {
        // Ignore body cancel errors on HEAD probes.
      }
      return new Response(null, {status: 200, headers});
    }

    return new Response(upstreamRes.body, {status: 200, headers});
  } catch {
    return jsonErrorResponse(502, 'Unable to download the requested installer right now.');
  } finally {
    clearTimeout(connectTimeout);
  }
}

export function resetReleasesCache(): void {
  cachedState = null;
}
