import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Fingerprint,
  ListChecks,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useMemo, useState} from 'react';
import {AndroidReleaseCard} from '@/components/AppDownloads';
import {
  InteractiveCard,
  RevealBlock,
  SCACE_EASE,
  SCACE_SPRING,
} from '@/components/MotionPrimitives';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SmartLink} from '@/components/SmartLink';
import {SiteLayout} from '@/components/SiteLayout';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import type {WorkforceChecklistPreview, WorkforceShiftItem} from '@/lib/types';
import {SEED_SITE_SETTINGS, SEED_SUITE_DATA, SEED_WORKFORCE_PAGE} from '@/sanity/seed';
import {getWorkforcePageFn} from '@/server/cms.functions';
import {FALLBACK_APP_RELEASES} from '@/server/releases';

export const Route = createFileRoute('/workforce')({
  loader: () => getWorkforcePageFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    const workforce = loaderData?.workforce ?? SEED_WORKFORCE_PAGE;
    return mergeRouteSeo({
      sanitySeo: workforce.seo ?? loaderData?.seo,
      settings,
      fallbackTitle: 'Workforce Android — Biometric Shifts, Tasks & Branch Attendance | Scace',
      fallbackDescription: workforce.heroDescription,
      path: '/workforce',
      jsonLd: [
        buildOrganizationJsonLd(settings),
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Solutions', path: '/solutions'},
            {name: 'Workforce Android', path: '/workforce'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: WorkforcePage,
});

type AndroidTab = 'shift' | 'tasks' | 'swaps' | 'sync';

const FEATURE_ICONS = [Fingerprint, ListChecks, RefreshCw, WifiOff] as const;

function WorkforcePage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const workforce = loaderData?.workforce ?? SEED_WORKFORCE_PAGE;
  const hidden = workforce.hiddenSections ?? {};
  const initialShifts = Array.isArray(loaderData?.suite?.shifts)
    ? loaderData.suite.shifts
    : SEED_SUITE_DATA.shifts;
  const releases = loaderData?.releases ?? FALLBACK_APP_RELEASES;

  const [activeAndroidTab, setActiveAndroidTab] = useState<AndroidTab>('shift');
  const [deviceClockedIn, setDeviceClockedIn] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [queuedOfflineEvents, setQueuedOfflineEvents] = useState(0);
  const [deviceSwapApproved, setDeviceSwapApproved] = useState(false);
  const [checklist, setChecklist] = useState<WorkforceChecklistPreview[]>(
    workforce.checklistTemplates,
  );
  const [branchFilter, setBranchFilter] = useState<string>('All Branches');
  const [shifts, setShifts] = useState<WorkforceShiftItem[]>(initialShifts);

  const branchOptions = useMemo(
    () => ['All Branches', ...Array.from(new Set(shifts.map((item) => item.branch)))],
    [shifts],
  );

  const filteredShifts = useMemo(
    () =>
      branchFilter === 'All Branches'
        ? shifts
        : shifts.filter((item) => item.branch === branchFilter),
    [branchFilter, shifts],
  );

  const completedChecklistCount = checklist.filter((item) => item.completed).length;
  const clockedInCount = shifts.filter((item) => item.clockedIn).length;
  const pendingSwapCount = shifts.filter((item) => item.swapRequested).length;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleToggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextCompleted = !item.completed;
        trackEvent('workforce_checklist_toggled', {itemId: id, completed: nextCompleted});
        if (offlineMode) {
          setQueuedOfflineEvents((count) => count + 1);
        }
        return {...item, completed: nextCompleted};
      }),
    );
  };

  const handleToggleDeviceClock = () => {
    const nextClocked = !deviceClockedIn;
    setDeviceClockedIn(nextClocked);
    if (offlineMode) {
      setQueuedOfflineEvents((count) => count + 1);
    }
    trackEvent('workforce_android_biometric_toggled', {clockedIn: nextClocked});
  };

  const handleToggleOfflineMode = () => {
    const nextOffline = !offlineMode;
    setOfflineMode(nextOffline);
    if (!nextOffline) {
      setQueuedOfflineEvents(0);
    }
    trackEvent('workforce_offline_mode_toggled', {offline: nextOffline});
  };

  const handleApproveDeviceSwap = () => {
    setDeviceSwapApproved(true);
    if (offlineMode) {
      setQueuedOfflineEvents((count) => count + 1);
    }
    trackEvent('workforce_swap_approved', {
      shiftId: 'android-preview',
      source: 'android_companion',
    });
  };

  const toggleShiftClockIn = (id: string) => {
    setShifts((prev) =>
      prev.map((sh) => {
        if (sh.id !== id) return sh;
        const nextClockedIn = !sh.clockedIn;
        trackEvent('workforce_clock_toggled', {
          shiftId: id,
          staffName: sh.staffName,
          clockedIn: nextClockedIn,
        });
        return {...sh, clockedIn: nextClockedIn};
      }),
    );
  };

  const verifyShiftTask = (id: string) => {
    setShifts((prev) =>
      prev.map((sh) => {
        if (sh.id !== id || sh.tasksCompleted >= sh.totalTasks) return sh;
        const nextCompleted = sh.tasksCompleted + 1;
        trackEvent('workforce_task_verified', {shiftId: id, tasksCompleted: nextCompleted});
        return {...sh, tasksCompleted: nextCompleted};
      }),
    );
  };

  const approveRosterSwap = (id: string) => {
    trackEvent('workforce_swap_approved', {shiftId: id, source: 'supervisor_console'});
    setShifts((prev) => prev.map((sh) => (sh.id === id ? {...sh, swapRequested: false} : sh)));
  };

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Hero + Interactive Android Handheld Preview */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <RevealBlock immediate className="flex flex-col gap-5 lg:col-span-6">
            <div className="text-mono-sm text-brand-forest flex flex-wrap items-center gap-2 font-mono font-semibold tracking-wider uppercase">
              <Link to="/solutions" className="text-brand-ink-muted hover:text-brand-forest">
                Solutions
              </Link>
              <span aria-hidden="true" className="text-brand-border-dark/40">
                /
              </span>
              <span>{workforce.heroEyebrow}</span>
            </div>

            <h1 className="font-headline text-brand-ink text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:text-[2.625rem] lg:text-[3rem]">
              {workforce.heroHeadlinePrefix}{' '}
              <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
                {workforce.heroHeadlineAccent}
              </span>{' '}
              {workforce.heroHeadlineSuffix}
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[56ch] leading-relaxed text-pretty">
              {workforce.heroDescription}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <SmartLink
                href={workforce.primaryCtaTo || 'https://auth.scace.io/sign-up'}
                onClick={() => {
                  trackEvent('cta_clicked', {
                    source: 'workforce_hero',
                    label: workforce.primaryCtaLabel,
                  });
                  trackNavigationClick({
                    label: workforce.primaryCtaLabel,
                    destination: workforce.primaryCtaTo || 'https://auth.scace.io/sign-up',
                    area: 'hero',
                  });
                }}
                className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
              >
                <span>{workforce.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </SmartLink>
              {workforce.secondaryCtaTo && !workforce.secondaryCtaTo.startsWith('#') ? (
                <SmartLink
                  href={workforce.secondaryCtaTo}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  {workforce.secondaryCtaLabel}
                </SmartLink>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('workforce_scroll_to_console');
                    scrollToSection(
                      (workforce.secondaryCtaTo || '#supervisor-console').replace(/^#/, ''),
                    );
                  }}
                  className="bg-brand-surface border-brand-border text-brand-ink hover:bg-brand-surface-muted font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm border px-6 py-3 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  {workforce.secondaryCtaLabel}
                </button>
              )}
            </div>

            <div className="font-body text-body-sm text-brand-ink-muted border-brand-border/70 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-4">
              {(workforce.heroTrustItems?.length
                ? workforce.heroTrustItems
                : ['Branch Geofence Lock', 'Synced with Scace POS PINs']
              ).map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  {idx === 0 ? (
                    <MapPin className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldCheck
                      className="text-brand-forest h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item}</span>
                </span>
              ))}
              <a
                href={releases.android.apk.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('app_download_clicked', {
                    app: 'android',
                    version: releases.android.tagName,
                    assetName: releases.android.apk.name,
                    sourcePage: 'workforce_hero_meta',
                  })
                }
                className="text-brand-forest inline-flex items-center gap-1.5 font-medium hover:underline"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download APK ({releases.android.tagName})</span>
              </a>
            </div>
          </RevealBlock>

          {/* Interactive Android Companion Device Mockup */}
          <RevealBlock delay={0.06} immediate className="lg:col-span-6">
            <div className="mx-auto max-w-[440px]">
              <div className="bg-brand-forest-deep text-brand-on-dark border-brand-border-dark overflow-hidden rounded-2xl border shadow-lg">
                {/* Android Status Header */}
                <div className="border-brand-border-dark flex items-center justify-between gap-2 border-b bg-black/20 px-4 py-3">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-brand-lime font-semibold">
                      Scace Workforce · Android
                    </span>
                    <span className="text-mono-sm text-brand-on-dark-muted font-mono">
                      {workforce.deviceBranchLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleOfflineMode}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-xs whitespace-nowrap transition-colors ${
                      offlineMode
                        ? 'border-warning/50 bg-warning/15 text-brand-lime'
                        : 'text-brand-on-dark-muted border-white/15 bg-white/5 hover:text-white'
                    }`}
                  >
                    {offlineMode ? (
                      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Wifi className="text-brand-lime h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{offlineMode ? 'Offline Queue' : 'Online · Synced'}</span>
                  </button>
                </div>

                {/* Android Viewport Body */}
                <div className="min-h-[348px] p-4 sm:p-5">
                  {activeAndroidTab === 'shift' && (
                    <motion.div
                      key="tab-shift"
                      initial={{opacity: 0, y: 4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      transition={{duration: 0.16, ease: SCACE_EASE}}
                      className="flex flex-col gap-4"
                    >
                      <div className="bg-brand-forest-surface border-brand-border-dark flex items-center justify-between gap-3 rounded-lg border p-3.5">
                        <div>
                          <p className="font-headline text-headline-sm text-white">
                            {workforce.devicePersonaName || 'Amina Wanjiku'}
                          </p>
                          <p className="font-body text-body-sm text-brand-on-dark-muted">
                            {workforce.devicePersonaRole || 'Senior POS Cashier · 08:00 – 17:00'}
                          </p>
                        </div>
                        <span
                          className={`rounded-sm px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap ${
                            deviceClockedIn
                              ? 'bg-brand-lime text-brand-on-lime'
                              : 'text-brand-on-dark-muted bg-white/10'
                          }`}
                        >
                          {deviceClockedIn ? 'Clocked In' : 'Off Shift'}
                        </span>
                      </div>

                      <div className="bg-brand-forest-surface border-brand-border-dark grid grid-cols-2 gap-3 rounded-lg border p-3.5 font-mono tabular-nums">
                        <div>
                          <span className="text-brand-on-dark-muted block text-[11px] uppercase">
                            Geofence Check
                          </span>
                          <span className="text-brand-lime mt-0.5 block text-sm font-semibold">
                            Inside · 12m radius
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-brand-on-dark-muted block text-[11px] uppercase">
                            Shift Tasks
                          </span>
                          <span className="mt-0.5 block text-sm font-semibold text-white">
                            {completedChecklistCount}/{checklist.length} Verified
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleDeviceClock}
                        className={`font-label text-label-md flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] ${
                          deviceClockedIn
                            ? 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                            : 'bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover'
                        }`}
                      >
                        <Fingerprint className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>
                          {deviceClockedIn
                            ? 'Biometric Clock Out of Shift'
                            : 'Tap Fingerprint to Clock In'}
                        </span>
                      </button>

                      <p className="text-brand-on-dark-muted font-body text-center text-xs">
                        {workforce.deviceOfflineNote ||
                          'POS Terminal Till 01 & 02 PIN permissions follow clock-in status automatically.'}
                      </p>
                    </motion.div>
                  )}

                  {activeAndroidTab === 'tasks' && (
                    <motion.div
                      key="tab-tasks"
                      initial={{opacity: 0, y: 4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      transition={{duration: 0.16, ease: SCACE_EASE}}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm text-white">
                          Morning Floor Checklist
                        </span>
                        <span className="text-brand-lime font-mono text-xs font-semibold tabular-nums">
                          {completedChecklistCount}/{checklist.length} Complete
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        {checklist.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleToggleChecklistItem(item.id)}
                            className={`flex min-h-[52px] items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                              item.completed
                                ? 'border-brand-lime/40 bg-brand-lime/10'
                                : 'border-brand-border-dark bg-brand-forest-surface hover:border-white/25'
                            }`}
                          >
                            <CheckCircle2
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                item.completed ? 'text-brand-lime' : 'text-brand-on-dark-muted'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <p
                                className={`font-body text-xs leading-snug ${
                                  item.completed ? 'text-white/80 line-through' : 'text-white'
                                }`}
                              >
                                {item.title}
                              </p>
                              <span className="text-brand-on-dark-muted mt-1 block font-mono text-[11px] tabular-nums">
                                {item.windowLabel} · {item.station}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeAndroidTab === 'swaps' && (
                    <motion.div
                      key="tab-swaps"
                      initial={{opacity: 0, y: 4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      transition={{duration: 0.16, ease: SCACE_EASE}}
                      className="flex flex-col gap-4"
                    >
                      <div className="bg-brand-forest-surface border-brand-border-dark flex flex-col gap-3 rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-brand-lime font-mono text-xs uppercase">
                            Shift Coverage Request
                          </span>
                          <span className="text-brand-on-dark-muted font-mono text-xs tabular-nums">
                            Thu · 14:00 – 22:00
                          </span>
                        </div>
                        <div>
                          <p className="font-headline text-headline-sm text-white">
                            Amina Wanjiku → Grace Muthoni
                          </p>
                          <p className="font-body text-brand-on-dark-muted mt-1 text-xs">
                            Covers Westlands Till 02 evening rush. Automatically shifts cashier
                            terminal PIN access upon supervisor approval.
                          </p>
                        </div>
                      </div>

                      {deviceSwapApproved ? (
                        <div className="border-brand-lime/50 bg-brand-lime/15 flex min-h-[52px] items-center justify-center gap-2 rounded-lg border px-4 py-3 text-center">
                          <CheckCircle2
                            className="text-brand-lime h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-label text-label-sm text-brand-lime">
                            Swap Approved · POS PIN Synced for Grace
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApproveDeviceSwap}
                          className="bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-label text-label-md flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold whitespace-nowrap transition-colors"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Approve Swap &amp; Update POS PIN</span>
                        </button>
                      )}
                    </motion.div>
                  )}

                  {activeAndroidTab === 'sync' && (
                    <motion.div
                      key="tab-sync"
                      initial={{opacity: 0, y: 4}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -4}}
                      transition={{duration: 0.16, ease: SCACE_EASE}}
                      className="flex flex-col gap-4"
                    >
                      <div className="bg-brand-forest-surface border-brand-border-dark flex flex-col gap-3 rounded-lg border p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-sm text-white">
                            Local Android Sync Engine
                          </span>
                          <span className="text-brand-lime font-mono text-xs tabular-nums">
                            {offlineMode ? 'OFFLINE BUFFER' : 'LIVE WEBSOCKET'}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                          <div className="rounded-sm bg-black/25 p-3">
                            <span className="text-brand-on-dark-muted block text-[11px]">
                              Pending Queue
                            </span>
                            <span className="mt-1 block text-lg font-bold text-white">
                              {queuedOfflineEvents}
                            </span>
                          </div>
                          <div className="rounded-sm bg-black/25 p-3">
                            <span className="text-brand-on-dark-muted block text-[11px]">
                              Branch Synced
                            </span>
                            <span className="text-brand-lime mt-1 block text-lg font-bold">
                              42 Events
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleOfflineMode}
                        className="font-label text-label-md flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-3 whitespace-nowrap text-white transition-colors hover:bg-white/15"
                      >
                        {offlineMode ? (
                          <>
                            <Wifi className="text-brand-lime h-4 w-4 shrink-0" />
                            <span>Reconnect &amp; Replay Queued Logs</span>
                          </>
                        ) : (
                          <>
                            <WifiOff className="h-4 w-4 shrink-0" />
                            <span>Simulate Basement / No-Signal Shift</span>
                          </>
                        )}
                      </button>
                    </motion.div>
                  )}
                </div>

                {/* Bottom Android Thumb-Zone Navigation Tabs (44px+ Touch Targets) */}
                <div
                  role="tablist"
                  aria-label="Android App Preview Views"
                  className="border-brand-border-dark grid grid-cols-4 border-t bg-black/30"
                >
                  {(
                    [
                      {id: 'shift', label: 'My Shift', icon: Fingerprint},
                      {id: 'tasks', label: 'Tasks', icon: ListChecks},
                      {id: 'swaps', label: 'Swaps', icon: RefreshCw},
                      {id: 'sync', label: 'Offline', icon: Wifi},
                    ] as const
                  ).map((tab) => {
                    const TabIcon = tab.icon;
                    const active = activeAndroidTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setActiveAndroidTab(tab.id);
                          trackEvent('workforce_android_tab_selected', {tab: tab.id});
                        }}
                        className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? 'text-brand-lime bg-white/5'
                            : 'text-brand-on-dark-muted hover:text-white'
                        }`}
                      >
                        <TabIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{tab.label}</span>
                        {active && (
                          <motion.span
                            layoutId="workforce-android-tab-indicator"
                            transition={SCACE_SPRING}
                            className="bg-brand-lime absolute top-0 right-3 left-3 h-0.5"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Explainer Feature Grid (Sanity CMS Editable) */}
      {!hidden.features && (
        <section className="bg-brand-surface border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
            <div className="flex max-w-[680px] flex-col gap-2">
              <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
                {workforce.featuresEyebrow}
              </span>
              <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                {workforce.featuresHeadline}
              </h2>
              <p className="font-body text-body-md text-brand-ink-muted text-pretty">
                {workforce.featuresDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {workforce.features.map((feature, idx) => {
                const IconComp = FEATURE_ICONS[idx % FEATURE_ICONS.length];
                return (
                  <InteractiveCard
                    key={feature.id}
                    delay={idx * 0.04}
                    className="bg-brand-surface-sage border-brand-border flex flex-col justify-between gap-5 rounded-lg border p-6 sm:p-7"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-mono-sm text-brand-forest font-mono font-semibold uppercase">
                          {feature.tag}
                        </span>
                        <div className="bg-brand-surface border-brand-border flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border">
                          <IconComp className="text-brand-forest h-4 w-4" aria-hidden="true" />
                        </div>
                      </div>
                      <h3 className="font-headline text-headline-sm text-brand-ink">
                        {feature.title}
                      </h3>
                      <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed text-pretty">
                        {feature.description}
                      </p>
                    </div>

                    <div className="border-brand-border bg-brand-surface flex items-center justify-between gap-2 rounded-sm border px-4 py-2.5 font-mono text-xs tabular-nums">
                      <span className="text-brand-ink-muted">{feature.metricLabel}</span>
                      <span className="text-brand-forest font-semibold">{feature.metricValue}</span>
                    </div>
                  </InteractiveCard>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Live Shift Roster & Supervisor Console */}
      {!hidden.console && (
        <section
          id="supervisor-console"
          className="bg-brand-surface-sage border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="flex max-w-[660px] flex-col gap-2">
                <span className="font-label text-label-sm text-brand-forest font-semibold uppercase">
                  {workforce.floorConsoleEyebrow}
                </span>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink text-balance">
                  {workforce.floorConsoleHeadline}
                </h2>
                <p className="font-body text-body-sm text-brand-ink-muted text-pretty">
                  {workforce.floorConsoleDescription}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-brand-surface border-brand-border rounded-sm border px-4 py-2.5">
                  <span className="text-mono-sm text-brand-ink-muted block font-mono">
                    On Shift
                  </span>
                  <span className="font-headline text-headline-sm text-brand-ink tabular-nums">
                    {clockedInCount}/{shifts.length}
                  </span>
                </div>
                <div className="bg-brand-surface border-brand-border rounded-sm border px-4 py-2.5">
                  <span className="text-mono-sm text-brand-ink-muted block font-mono">
                    Swap Queue
                  </span>
                  <span className="font-headline text-headline-sm text-brand-forest tabular-nums">
                    {pendingSwapCount} Open
                  </span>
                </div>
                <div className="bg-brand-surface border-brand-border rounded-sm border px-4 py-2.5">
                  <span className="text-mono-sm text-brand-ink-muted block font-mono">
                    Checklist
                  </span>
                  <span className="font-headline text-headline-sm text-brand-ink tabular-nums">
                    {completedChecklistCount}/{checklist.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Branch Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {branchOptions.map((branch) => {
                const active = branchFilter === branch;
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => {
                      setBranchFilter(branch);
                      trackEvent('workforce_branch_filtered', {branch});
                    }}
                    className={`font-label text-label-md relative min-h-[44px] shrink-0 rounded-sm px-4 py-2 whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-brand-forest text-brand-surface font-semibold'
                        : 'bg-brand-surface border-brand-border text-brand-ink-muted hover:text-brand-ink border'
                    }`}
                  >
                    {branch}
                  </button>
                );
              })}
            </div>

            {/* Shift Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredShifts.map((shift) => {
                const pct = Math.round(
                  (shift.tasksCompleted / Math.max(1, shift.totalTasks)) * 100,
                );
                return (
                  <div
                    key={shift.id}
                    className="bg-brand-surface border-brand-border flex flex-col justify-between gap-4 rounded-lg border p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-headline text-headline-sm text-brand-ink">
                          {shift.staffName}
                        </h3>
                        <p className="font-body text-body-sm text-brand-ink-muted">
                          {shift.role} · {shift.branch}
                        </p>
                      </div>
                      <span
                        className={`rounded-sm px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap ${
                          shift.clockedIn
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-brand-surface-sage text-brand-ink-muted border-brand-border border'
                        }`}
                      >
                        {shift.clockedIn ? 'Clocked In' : 'Scheduled'}
                      </span>
                    </div>

                    <div className="bg-brand-surface-sage border-brand-border flex flex-col gap-2 rounded-sm border p-3.5">
                      <div className="text-mono-sm flex items-center justify-between gap-2 font-mono tabular-nums">
                        <span className="text-brand-ink flex items-center gap-1.5">
                          <Clock className="text-brand-forest h-3.5 w-3.5" aria-hidden="true" />
                          <span>{shift.shiftWindow}</span>
                        </span>
                        <span className="text-brand-ink font-semibold">
                          Tasks: {shift.tasksCompleted}/{shift.totalTasks} ({pct}%)
                        </span>
                      </div>
                      <div className="bg-brand-border h-1.5 w-full overflow-hidden rounded-full">
                        <div
                          className="bg-brand-forest h-full transition-all duration-300"
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => toggleShiftClockIn(shift.id)}
                        className="border-brand-border bg-brand-surface hover:bg-brand-surface-sage font-label text-label-sm text-brand-ink inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-3.5 py-2 whitespace-nowrap transition-colors"
                      >
                        <UserCheck className="text-brand-forest h-3.5 w-3.5" aria-hidden="true" />
                        <span>{shift.clockedIn ? 'Clock Out Shift' : 'Biometric Clock In'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={shift.tasksCompleted >= shift.totalTasks}
                        onClick={() => verifyShiftTask(shift.id)}
                        className="border-brand-border bg-brand-surface-sage hover:bg-brand-surface-muted font-label text-label-sm text-brand-ink inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border px-3.5 py-2 whitespace-nowrap transition-colors disabled:opacity-50"
                      >
                        <ListChecks className="text-brand-forest h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {shift.tasksCompleted >= shift.totalTasks
                            ? 'All Tasks Verified'
                            : 'Verify Task (+1)'}
                        </span>
                      </button>

                      {shift.swapRequested && (
                        <button
                          type="button"
                          onClick={() => approveRosterSwap(shift.id)}
                          className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-sm inline-flex min-h-[44px] items-center gap-1.5 rounded-sm px-3.5 py-2 whitespace-nowrap transition-colors"
                        >
                          <CheckCircle2
                            className="text-brand-lime h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Approve Shift Swap</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Direct Android APK Release Download Section */}
      {!hidden.downloads && (
        <section className="bg-brand-surface-sage border-brand-border border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-brand-forest font-mono text-xs font-semibold uppercase">
                  INSTALL ON ANDROID · GITHUB RELEASES
                </p>
                <h2 className="font-headline text-headline-md sm:text-headline-lg text-brand-ink mt-1 text-balance">
                  {workforce.downloadsHeading || 'Download the latest Scace Android APK'}
                </h2>
              </div>
              <Link
                to="/downloads"
                className="text-brand-forest font-label text-label-md inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap hover:underline"
              >
                <span>All Releases &amp; POS Desktop</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <AndroidReleaseCard
              android={releases.android}
              releasesUrl={releases.releasesUrl}
              sourcePage="workforce_page"
              description={workforce.downloadsDescription}
            />
          </div>
        </section>
      )}

      {/* Customer Proof & Conversion Footer Banner */}
      {(!hidden.proof || !hidden.cta) && (
        <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {!hidden.proof && (
              <div
                className={`bg-brand-surface-sage border-brand-border grid grid-cols-1 overflow-hidden rounded-lg border sm:grid-cols-12 ${
                  hidden.cta ? 'lg:col-span-12' : 'lg:col-span-7'
                }`}
              >
                <div className="min-h-[220px] sm:col-span-5">
                  <OptimizedImage
                    media={workforce.showcaseMedia}
                    width={640}
                    height={520}
                    sizes="(max-width: 640px) 100vw, 280px"
                    className="h-full w-full object-cover"
                    fallbackClassName="h-full min-h-[220px] w-full text-headline-md"
                  />
                </div>
                <div className="flex flex-col justify-between gap-5 p-6 sm:col-span-7">
                  <div className="flex flex-col gap-3">
                    <span className="text-mono-sm text-brand-forest inline-flex items-center gap-1.5 font-mono uppercase">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{workforce.proofEyebrow || 'IN THE FIELD · CUSTOMER PROOF'}</span>
                    </span>
                    <blockquote className="font-body text-body-md text-brand-ink leading-relaxed text-pretty">
                      {workforce.proofQuote}
                    </blockquote>
                  </div>

                  <div className="border-brand-border flex items-center justify-between gap-3 border-t pt-4">
                    <div className="flex items-center gap-3">
                      <OptimizedImage
                        media={workforce.proofMedia}
                        width={96}
                        height={96}
                        className="h-10 w-10 rounded-full object-cover"
                        fallbackClassName="h-10 w-10 rounded-full text-xs"
                      />
                      <div>
                        <p className="font-label text-label-md text-brand-ink">
                          {workforce.proofAuthor}
                        </p>
                        <p className="font-body text-brand-ink-muted text-xs">
                          {workforce.proofRole}
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/pos"
                      className="text-brand-forest font-label text-label-sm inline-flex items-center gap-1 whitespace-nowrap hover:underline"
                    >
                      <span>Scace POS</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {!hidden.cta && (
              <div
                className={`bg-brand-forest-deep text-brand-on-dark flex flex-col justify-between gap-6 rounded-lg p-6 sm:p-8 ${
                  hidden.proof ? 'lg:col-span-12' : 'lg:col-span-5'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-brand-lime font-semibold tracking-wide">
                    {workforce.ctaEyebrow}
                  </span>
                  <h2 className="font-headline text-headline-md text-brand-on-dark text-balance">
                    {workforce.ctaHeadline}
                  </h2>
                  <p className="font-body text-body-sm text-brand-on-dark-muted text-pretty">
                    {workforce.ctaDescription}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <SmartLink
                    href={workforce.ctaPrimaryTo || 'https://auth.scace.io/sign-up'}
                    onClick={() => {
                      trackEvent('cta_clicked', {
                        source: 'workforce_bottom_card',
                        label: workforce.ctaPrimaryLabel || 'Start 14-Day Free Trial',
                      });
                      trackNavigationClick({
                        label: workforce.ctaPrimaryLabel || 'Start 14-Day Free Trial',
                        destination: workforce.ctaPrimaryTo || 'https://auth.scace.io/sign-up',
                        area: 'cta_banner',
                      });
                    }}
                    className="bg-brand-lime text-brand-on-lime hover:bg-brand-lime-hover font-label text-label-lg flex min-h-[48px] items-center justify-center rounded-sm px-5 py-3 font-semibold whitespace-nowrap transition-colors"
                  >
                    {workforce.ctaPrimaryLabel || 'Start 14-Day Free Trial'}
                  </SmartLink>
                  <SmartLink
                    href={workforce.ctaSecondaryTo || '/demo'}
                    onClick={() => {
                      trackEvent('cta_clicked', {
                        source: 'workforce_bottom_card',
                        label: workforce.ctaSecondaryLabel || 'Book Guided Team Walkthrough',
                      });
                      trackNavigationClick({
                        label: workforce.ctaSecondaryLabel || 'Book Guided Team Walkthrough',
                        destination: workforce.ctaSecondaryTo || '/demo',
                        area: 'cta_banner',
                      });
                    }}
                    className="bg-brand-forest-surface text-brand-on-dark hover:bg-brand-forest font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-5 py-2.5 whitespace-nowrap transition-colors"
                  >
                    {workforce.ctaSecondaryLabel || 'Book Guided Team Walkthrough'}
                  </SmartLink>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
