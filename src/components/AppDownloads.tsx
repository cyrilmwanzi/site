import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import {useMemo, useState, useSyncExternalStore} from 'react';
import {trackEvent} from '@/lib/posthog';
import type {
  AndroidAppRelease,
  PosAppRelease,
  ReleaseAssetItem,
  ReleasePlatform,
} from '@/lib/types';

export type DesktopTabPlatform = 'windows' | 'macos' | 'linux' | 'all';

export function detectClientPlatform(): Exclude<ReleasePlatform, 'web'> {
  if (typeof navigator === 'undefined') {
    return 'windows';
  }
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'android';
  if (ua.includes('mac os') || ua.includes('macintosh')) return 'macos';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
}

export function formatReleaseDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return 'Latest Release';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(parsed));
}

function CopyShaButton({sha256, assetName}: {sha256: string; assetName: string}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(sha256);
      }
      setCopied(true);
      trackEvent('download_sha256_copied', {assetName});
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="border-brand-border bg-brand-surface text-brand-ink-muted hover:text-brand-ink hover:bg-brand-surface-sage inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3 py-1.5 font-mono text-xs whitespace-nowrap transition-colors"
    >
      {copied ? (
        <>
          <Check className="text-brand-forest h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Copied SHA-256</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Copy SHA-256 ({sha256.slice(0, 8)}…)</span>
        </>
      )}
    </button>
  );
}

export function AndroidReleaseCard({
  android,
  releasesUrl,
  sourcePage,
  title = 'Scace Android App',
  description = 'Run mobile POS checkouts, branch stock transfers, biometric shift clock-ins, and guided floor checklists on Android tablets and handhelds—with offline queue sync built in.',
}: {
  android: AndroidAppRelease;
  releasesUrl: string;
  sourcePage: string;
  title?: string;
  description?: string;
}) {
  const {apk} = android;

  return (
    <div className="bg-brand-surface border-brand-border flex flex-col justify-between gap-6 rounded-lg border p-6 sm:p-8">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-brand-forest text-brand-lime flex h-11 w-11 shrink-0 items-center justify-center rounded-sm">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-headline text-headline-sm text-brand-ink">{title}</h3>
              <p className="text-brand-ink-muted font-mono text-xs tabular-nums">
                {android.tagName} · {apk.sizeLabel} · {formatReleaseDate(android.publishedAt)}
              </p>
            </div>
          </div>
          <a
            href={android.releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-forest font-label text-label-sm inline-flex items-center gap-1 whitespace-nowrap hover:underline"
          >
            <span>Release Notes</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed text-pretty">
          {description}
        </p>

        <div className="bg-brand-surface-sage border-brand-border flex flex-col gap-2 rounded-md border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-brand-ink font-mono text-xs font-semibold">{apk.name}</span>
            <span className="text-brand-ink-muted font-mono text-xs tabular-nums">
              {apk.architecture}
            </span>
          </div>
          {apk.sha256 && (
            <p className="text-brand-ink-muted font-mono text-[11px] break-all tabular-nums">
              SHA-256: {apk.sha256}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a
            href={apk.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent('app_download_clicked', {
                app: 'android',
                version: android.tagName,
                assetName: apk.name,
                sourcePage,
              })
            }
            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-5 py-2.5 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download Android APK ({android.tagName})</span>
          </a>

          {apk.sha256 && <CopyShaButton sha256={apk.sha256} assetName={apk.name} />}

          {apk.checksumFileUrl && (
            <a
              href={apk.checksumFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('app_checksum_clicked', {
                  app: 'android',
                  version: android.tagName,
                  sourcePage,
                })
              }
              className="border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-sage font-label text-label-sm inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2 whitespace-nowrap transition-colors"
            >
              <ShieldCheck className="text-brand-forest h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>.sha256 File</span>
            </a>
          )}
        </div>

        <p className="text-brand-ink-muted font-mono text-xs">
          Source:{' '}
          <a
            href={releasesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-forest hover:underline"
          >
            github.com/cyrilmwanzi/erpm/releases
          </a>
        </p>
      </div>
    </div>
  );
}

const DESKTOP_PLATFORM_TABS: Array<{id: DesktopTabPlatform; label: string}> = [
  {id: 'windows', label: 'Windows'},
  {id: 'macos', label: 'macOS'},
  {id: 'linux', label: 'Linux'},
  {id: 'all', label: 'All Installers'},
];

function PlatformIcon({platform}: {platform: ReleasePlatform}) {
  if (platform === 'macos') return <Laptop className="h-4 w-4" aria-hidden="true" />;
  if (platform === 'linux') return <Terminal className="h-4 w-4" aria-hidden="true" />;
  return <Monitor className="h-4 w-4" aria-hidden="true" />;
}

function subscribeNoop() {
  return () => {};
}

function getClientDesktopPlatformSnapshot(): DesktopTabPlatform | null {
  const detected = detectClientPlatform();
  return detected === 'windows' || detected === 'macos' || detected === 'linux' ? detected : null;
}

function getServerDesktopPlatformSnapshot(): DesktopTabPlatform | null {
  return null;
}

export function PosReleaseCard({
  pos,
  releasesUrl,
  sourcePage,
  title = 'Scace POS Desktop App',
  description = 'Native desktop counter register with local SQLite offline resilience, USB/network thermal printer support, M-Pesa Daraja STK Push, and direct KRA eTIMS CU fiscal signing.',
}: {
  pos: PosAppRelease;
  releasesUrl: string;
  sourcePage: string;
  title?: string;
  description?: string;
}) {
  const detectedHint = useSyncExternalStore(
    subscribeNoop,
    getClientDesktopPlatformSnapshot,
    getServerDesktopPlatformSnapshot,
  );
  const [userPlatform, setUserPlatform] = useState<DesktopTabPlatform | null>(null);
  const selectedPlatform = userPlatform ?? detectedHint ?? 'windows';

  const visibleInstallers = useMemo(() => {
    if (selectedPlatform === 'all') {
      return pos.installers.filter((item) => item.platform !== 'web');
    }
    return pos.installers.filter((item) => item.platform === selectedPlatform);
  }, [pos.installers, selectedPlatform]);

  const primaryInstaller: ReleaseAssetItem | undefined =
    visibleInstallers.find((item) => item.recommended) ?? visibleInstallers[0];

  return (
    <div className="bg-brand-surface border-brand-border flex flex-col justify-between gap-6 rounded-lg border p-6 sm:p-8">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-brand-forest-deep text-brand-lime flex h-11 w-11 shrink-0 items-center justify-center rounded-sm">
              <Monitor className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-headline text-headline-sm text-brand-ink">{title}</h3>
              <p className="text-brand-ink-muted font-mono text-xs tabular-nums">
                Release {pos.tagName} · POS v{pos.appVersion} · {formatReleaseDate(pos.publishedAt)}
              </p>
            </div>
          </div>
          <a
            href={pos.releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-forest font-label text-label-sm inline-flex items-center gap-1 whitespace-nowrap hover:underline"
          >
            <span>Release Notes</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed text-pretty">
          {description}
        </p>

        {/* Platform Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Select Scace POS operating system"
            className="bg-brand-surface-sage border-brand-border inline-flex flex-wrap gap-1 rounded-md border p-1"
          >
            {DESKTOP_PLATFORM_TABS.map((tab) => {
              const active = selectedPlatform === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setUserPlatform(tab.id);
                    trackEvent('download_platform_selected', {
                      app: 'pos',
                      platform: tab.id,
                      sourcePage,
                    });
                  }}
                  className={`font-label text-label-sm min-h-[36px] rounded-sm px-3 py-1.5 whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-brand-forest text-brand-surface font-semibold'
                      : 'text-brand-ink-muted hover:text-brand-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          {detectedHint && detectedHint === selectedPlatform && (
            <span className="text-brand-forest font-mono text-xs">Matched for your OS</span>
          )}
        </div>

        {/* Installer Rows */}
        <div className="border-brand-border divide-brand-border divide-y overflow-hidden rounded-md border">
          {visibleInstallers.map((asset) => {
            const isPrimary = primaryInstaller?.id === asset.id;
            return (
              <div
                key={asset.id}
                className="bg-brand-surface-sage/50 flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="text-brand-forest mt-0.5 shrink-0">
                    <PlatformIcon platform={asset.platform} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-brand-ink">{asset.label}</p>
                    <p className="text-brand-ink-muted font-mono text-xs tabular-nums">
                      {asset.architecture} · {asset.sizeLabel} · {asset.name}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {asset.sha256 && <CopyShaButton sha256={asset.sha256} assetName={asset.name} />}
                  <a
                    href={asset.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('app_download_clicked', {
                        app: 'pos',
                        platform: asset.platform,
                        version: pos.tagName,
                        appVersion: pos.appVersion,
                        assetName: asset.name,
                        sourcePage,
                      })
                    }
                    className={`font-label text-label-sm inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-sm px-4 py-2 whitespace-nowrap transition-colors ${
                      isPrimary
                        ? 'bg-brand-forest text-brand-surface hover:bg-brand-forest-hover'
                        : 'border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-surface-muted border'
                    }`}
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Download {asset.extension}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-brand-ink-muted font-mono text-xs">
        Source:{' '}
        <a
          href={releasesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-forest hover:underline"
        >
          github.com/cyrilmwanzi/erpm/releases
        </a>
      </p>
    </div>
  );
}
