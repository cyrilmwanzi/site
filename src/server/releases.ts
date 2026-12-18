import type {
  AndroidAppRelease,
  GitHubAppReleasesPayload,
  PosAppRelease,
  ReleaseAssetItem,
} from '@/lib/types';

export const GITHUB_RELEASES_REPO = 'cyrilmwanzi/erpm';
export const GITHUB_RELEASES_PAGE_URL = `https://github.com/${GITHUB_RELEASES_REPO}/releases`;
export const GITHUB_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_RELEASES_REPO}/releases?per_page=15`;

const CACHE_TTL_MS = 10 * 60 * 1000;

interface GitHubApiAsset {
  id?: number;
  name?: string;
  size?: number;
  digest?: string | null;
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

let cachedReleases: {expiresAt: number; payload: GitHubAppReleasesPayload} | null = null;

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

export function isTrustedGitHubUrl(url?: string | null): url is string {
  if (!url || typeof url !== 'string') {
    return false;
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:') {
      return false;
    }
    if (
      parsed.hostname === 'github.com' &&
      parsed.pathname.startsWith(`/${GITHUB_RELEASES_REPO}/`)
    ) {
      return true;
    }
    if (parsed.hostname === 'objects.githubusercontent.com') {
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

export const FALLBACK_ANDROID_RELEASE: AndroidAppRelease = {
  tagName: 'v1.2.4',
  releaseName: 'Scace v1.2.4',
  publishedAt: '2026-12-18T12:40:57Z',
  releaseUrl: `${GITHUB_RELEASES_PAGE_URL}/tag/v1.2.4`,
  apk: {
    id: 'fallback-android-apk',
    name: 'scace-v1.2.4.apk',
    label: 'Android APK Package (.apk)',
    platform: 'android',
    architecture: 'Android 8.0+ (arm64 / universal)',
    extension: '.apk',
    sizeBytes: 31471723,
    sizeLabel: '30.0 MB',
    downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.4/scace-v1.2.4.apk`,
    sha256: 'ba58208b535cae8cbe360911a10826db5fe1fa1454d74d39e20a40369648dc9d',
    checksumFileUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.4/scace-v1.2.4.apk.sha256`,
    recommended: true,
  },
};

export const FALLBACK_POS_RELEASE: PosAppRelease = {
  tagName: 'v1.2.3',
  releaseName: 'Scace v1.2.3',
  appVersion: '4.12.0',
  publishedAt: '2026-12-14T12:59:01Z',
  releaseUrl: `${GITHUB_RELEASES_PAGE_URL}/tag/v1.2.3`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/Scace.POS_4.12.0_x64-setup.exe`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/Scace.POS_4.12.0_x64_en-US.msi`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/Scace.POS_4.12.0_universal.dmg`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/Scace.POS_4.12.0_amd64.deb`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/Scace.POS_4.12.0_amd64.AppImage`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/Scace.POS-4.12.0-1.x86_64.rpm`,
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
      downloadUrl: `${GITHUB_RELEASES_PAGE_URL}/download/v1.2.3/scace-pos-web.tar.gz`,
    },
  ],
};

export const FALLBACK_APP_RELEASES: GitHubAppReleasesPayload = {
  repository: GITHUB_RELEASES_REPO,
  releasesUrl: GITHUB_RELEASES_PAGE_URL,
  source: 'fallback-snapshot',
  fetchedAt: '2026-12-18T12:40:57Z',
  android: FALLBACK_ANDROID_RELEASE,
  pos: FALLBACK_POS_RELEASE,
  recentTags: [
    {
      tagName: 'v1.2.4',
      publishedAt: '2026-12-18T12:40:57Z',
      releaseUrl: `${GITHUB_RELEASES_PAGE_URL}/tag/v1.2.4`,
      hasAndroid: true,
      hasPos: false,
    },
    {
      tagName: 'v1.2.3',
      publishedAt: '2026-12-14T12:59:01Z',
      releaseUrl: `${GITHUB_RELEASES_PAGE_URL}/tag/v1.2.3`,
      hasAndroid: true,
      hasPos: true,
    },
    {
      tagName: 'v1.2.2',
      publishedAt: '2026-12-14T09:29:10Z',
      releaseUrl: `${GITHUB_RELEASES_PAGE_URL}/tag/v1.2.2`,
      hasAndroid: true,
      hasPos: true,
    },
  ],
};

function findAndroidApkAsset(release: GitHubApiRelease): ReleaseAssetItem | null {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const apkAsset = assets.find(
    (asset) =>
      typeof asset.name === 'string' &&
      /^scace-.*\.apk$/i.test(asset.name) &&
      isTrustedGitHubUrl(asset.browser_download_url),
  );
  if (!apkAsset || !apkAsset.name || !isTrustedGitHubUrl(apkAsset.browser_download_url)) {
    return null;
  }

  const shaAsset = assets.find(
    (asset) =>
      typeof asset.name === 'string' &&
      asset.name.toLowerCase() === `${apkAsset.name!.toLowerCase()}.sha256` &&
      isTrustedGitHubUrl(asset.browser_download_url),
  );

  const sizeBytes = typeof apkAsset.size === 'number' ? apkAsset.size : 0;

  return {
    id: String(apkAsset.id ?? apkAsset.name),
    name: apkAsset.name,
    label: 'Android APK Package (.apk)',
    platform: 'android',
    architecture: 'Android 8.0+ (arm64 / universal)',
    extension: '.apk',
    sizeBytes,
    sizeLabel: formatByteSize(sizeBytes),
    downloadUrl: apkAsset.browser_download_url,
    sha256: cleanSha256(apkAsset.digest),
    checksumFileUrl: isTrustedGitHubUrl(shaAsset?.browser_download_url)
      ? shaAsset.browser_download_url
      : undefined,
    recommended: true,
  };
}

function classifyPosAsset(asset: GitHubApiAsset): ReleaseAssetItem | null {
  const name = asset.name?.trim();
  if (!name || !isTrustedGitHubUrl(asset.browser_download_url)) {
    return null;
  }

  const sizeBytes = typeof asset.size === 'number' ? asset.size : 0;
  const sha256 = cleanSha256(asset.digest);
  const id = String(asset.id ?? name);

  if (/^Scace\.POS_.*setup\.exe$/i.test(name)) {
    return {
      id,
      name,
      label: 'Windows Setup (.exe)',
      platform: 'windows',
      architecture: 'Windows 10/11 (x64)',
      extension: '.exe',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
      recommended: true,
    };
  }

  if (/^Scace\.POS_.*\.msi$/i.test(name)) {
    return {
      id,
      name,
      label: 'Windows Enterprise MSI (.msi)',
      platform: 'windows',
      architecture: 'Windows 10/11 (x64)',
      extension: '.msi',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
    };
  }

  if (/^Scace\.POS_.*\.dmg$/i.test(name)) {
    return {
      id,
      name,
      label: 'macOS Universal (.dmg)',
      platform: 'macos',
      architecture: 'Apple Silicon & Intel',
      extension: '.dmg',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
      recommended: true,
    };
  }

  if (/^Scace\.POS_.*\.deb$/i.test(name)) {
    return {
      id,
      name,
      label: 'Debian / Ubuntu (.deb)',
      platform: 'linux',
      architecture: 'Linux amd64',
      extension: '.deb',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
      recommended: true,
    };
  }

  if (/^Scace\.POS_.*\.AppImage$/i.test(name)) {
    return {
      id,
      name,
      label: 'Portable AppImage (.AppImage)',
      platform: 'linux',
      architecture: 'Linux amd64',
      extension: '.AppImage',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
    };
  }

  if (/^Scace\.POS-.*\.rpm$/i.test(name)) {
    return {
      id,
      name,
      label: 'Fedora / RHEL (.rpm)',
      platform: 'linux',
      architecture: 'Linux x86_64',
      extension: '.rpm',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
    };
  }

  if (/^scace-pos-web\.tar\.gz$/i.test(name)) {
    return {
      id,
      name,
      label: 'Web Terminal Archive (.tar.gz)',
      platform: 'web',
      architecture: 'Static Bundle',
      extension: '.tar.gz',
      sizeBytes,
      sizeLabel: formatByteSize(sizeBytes),
      downloadUrl: asset.browser_download_url,
      sha256,
    };
  }

  return null;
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

export function parseGitHubReleasesPayload(
  rawReleases: GitHubApiRelease[],
  fetchedAt = new Date().toISOString(),
): GitHubAppReleasesPayload {
  const validReleases = (Array.isArray(rawReleases) ? rawReleases : []).filter(
    (rel) =>
      rel &&
      !rel.draft &&
      !rel.prerelease &&
      typeof rel.tag_name === 'string' &&
      rel.tag_name.length > 0,
  );

  let latestAndroid: AndroidAppRelease | null = null;
  let latestPos: PosAppRelease | null = null;

  const recentTags: GitHubAppReleasesPayload['recentTags'] = [];

  for (const rel of validReleases) {
    const tagName = rel.tag_name!;
    const releaseName = rel.name?.trim() || `Scace ${tagName}`;
    const publishedAt = rel.published_at || fetchedAt;
    const releaseUrl = isTrustedGitHubUrl(rel.html_url)
      ? rel.html_url
      : `${GITHUB_RELEASES_PAGE_URL}/tag/${encodeURIComponent(tagName)}`;

    const apk = findAndroidApkAsset(rel);
    const installers = (Array.isArray(rel.assets) ? rel.assets : [])
      .map(classifyPosAsset)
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
        releaseUrl,
        apk,
      };
    }

    if (installers.length > 0 && !latestPos) {
      latestPos = {
        tagName,
        releaseName,
        appVersion: extractPosVersion(installers, tagName),
        publishedAt,
        releaseUrl,
        installers,
      };
    }

    if ((apk || installers.length > 0) && recentTags.length < 5) {
      recentTags.push({
        tagName,
        publishedAt,
        releaseUrl,
        hasAndroid: Boolean(apk),
        hasPos: installers.length > 0,
      });
    }
  }

  return {
    repository: GITHUB_RELEASES_REPO,
    releasesUrl: GITHUB_RELEASES_PAGE_URL,
    source: latestAndroid || latestPos ? 'github-live' : 'fallback-snapshot',
    fetchedAt,
    android: latestAndroid ?? FALLBACK_ANDROID_RELEASE,
    pos: latestPos ?? FALLBACK_POS_RELEASE,
    recentTags: recentTags.length > 0 ? recentTags : FALLBACK_APP_RELEASES.recentTags,
  };
}

export async function fetchLatestAppReleases(
  options: {forceRefresh?: boolean; fetchImpl?: typeof fetch} = {},
): Promise<GitHubAppReleasesPayload> {
  const now = Date.now();
  if (!options.forceRefresh && cachedReleases && cachedReleases.expiresAt > now) {
    return cachedReleases.payload;
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return FALLBACK_APP_RELEASES;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetchFn(GITHUB_RELEASES_API_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'scace-operations-site',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return cachedReleases?.payload ?? FALLBACK_APP_RELEASES;
    }

    const json = (await response.json()) as GitHubApiRelease[];
    if (!Array.isArray(json) || json.length === 0) {
      return cachedReleases?.payload ?? FALLBACK_APP_RELEASES;
    }

    const payload = parseGitHubReleasesPayload(json);
    cachedReleases = {
      expiresAt: now + CACHE_TTL_MS,
      payload,
    };
    return payload;
  } catch {
    return cachedReleases?.payload ?? FALLBACK_APP_RELEASES;
  } finally {
    clearTimeout(timeout);
  }
}

export function resetReleasesCache(): void {
  cachedReleases = null;
}
