import {Link, useRouterState} from '@tanstack/react-router';
import {Layers, Menu, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useState, type ReactNode} from 'react';
import {SCACE_EASE, SCACE_SPRING} from '@/components/MotionPrimitives';
import {SmartLink} from '@/components/SmartLink';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import type {SiteSettingsData} from '@/lib/types';
import {isSafeHref} from '@/sanity/merge';
import {SEED_SITE_SETTINGS} from '@/sanity/seed';

interface SiteLayoutProps {
  children: ReactNode;
  settings?: SiteSettingsData;
  fullFooter?: boolean;
  mainClassName?: string;
}

export function SiteLayout({
  children,
  settings = SEED_SITE_SETTINGS,
  fullFooter = false,
  mainClassName = 'flex-1 flex flex-col',
}: SiteLayoutProps) {
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const pathname = useRouterState({select: (s) => s.location.pathname});
  const mobileMenuOpen = openedPath === pathname;

  const mainNav =
    Array.isArray(settings.mainNav) && settings.mainNav.length > 0
      ? settings.mainNav
      : (SEED_SITE_SETTINGS.mainNav ?? []);
  const mobileExtraNav =
    Array.isArray(settings.mobileExtraNav) && settings.mobileExtraNav.length > 0
      ? settings.mobileExtraNav
      : (SEED_SITE_SETTINGS.mobileExtraNav ?? []);
  const headerSecondaryCta = settings.headerSecondaryCta ?? SEED_SITE_SETTINGS.headerSecondaryCta;
  const headerPrimaryCta = settings.headerPrimaryCta ?? SEED_SITE_SETTINGS.headerPrimaryCta;
  const footerColumns =
    Array.isArray(settings.footerColumns) && settings.footerColumns.length > 0
      ? settings.footerColumns
      : (SEED_SITE_SETTINGS.footerColumns ?? []);
  const compactFooterLinks =
    Array.isArray(settings.compactFooterLinks) && settings.compactFooterLinks.length > 0
      ? settings.compactFooterLinks
      : (SEED_SITE_SETTINGS.compactFooterLinks ?? []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedPath(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="bg-brand-surface text-brand-ink font-body flex min-h-screen flex-col overflow-x-clip">
      {/* Top Navigation Bar */}
      <header className="bg-brand-surface-sage/95 border-brand-border sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur-sm sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-6 lg:gap-10">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <div className="bg-brand-forest text-brand-lime flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-transform duration-200 group-hover:scale-105">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-sm text-brand-ink">
              {settings.brandName}
            </span>
          </Link>

          <nav
            aria-label="Primary Site Navigation"
            className="hidden items-center gap-6 md:flex lg:gap-8"
          >
            {mainNav.map((item) => {
              if (!item.label || !isSafeHref(item.href)) {
                return null;
              }
              const isActive =
                pathname === item.href ||
                (item.href === '/blogs' && pathname.startsWith('/blogs')) ||
                (item.href === '/industries' && pathname.startsWith('/industries'));
              return (
                <SmartLink
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() =>
                    trackNavigationClick({
                      label: item.label,
                      destination: item.href,
                      area: 'header',
                    })
                  }
                  className={`font-label text-label-md relative shrink-0 py-2 whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? 'text-brand-forest font-semibold'
                      : 'text-brand-ink-muted hover:text-brand-ink'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="scace-active-nav"
                      transition={SCACE_SPRING}
                      className="bg-brand-lime absolute right-0 bottom-0 left-0 h-0.5 rounded-full"
                    />
                  )}
                </SmartLink>
              );
            })}
          </nav>
        </div>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {headerSecondaryCta?.label && isSafeHref(headerSecondaryCta.href) && (
            <SmartLink
              href={headerSecondaryCta.href}
              onClick={() =>
                trackNavigationClick({
                  label: headerSecondaryCta.label,
                  destination: headerSecondaryCta.href,
                  area: 'header',
                })
              }
              className="text-brand-ink-muted hover:text-brand-ink font-label text-label-md shrink-0 rounded-sm px-3 py-2 whitespace-nowrap transition-colors duration-150"
            >
              {headerSecondaryCta.label}
            </SmartLink>
          )}
          {headerPrimaryCta?.label && isSafeHref(headerPrimaryCta.href) && (
            <SmartLink
              href={headerPrimaryCta.href}
              onClick={() =>
                trackNavigationClick({
                  label: headerPrimaryCta.label,
                  destination: headerPrimaryCta.href,
                  area: 'header',
                })
              }
              className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md shrink-0 rounded-sm px-4 py-2 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
            >
              {headerPrimaryCta.label}
            </SmartLink>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => {
            const nextOpen = openedPath !== pathname;
            setOpenedPath(nextOpen ? pathname : null);
            trackEvent('mobile_nav_toggled', {open: nextOpen});
          }}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-overlay"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="border-brand-border bg-brand-surface text-brand-ink flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border transition-transform duration-150 active:scale-95 md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Navigation Overlay Sidebar */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <div
            id="mobile-nav-overlay"
            data-testid="mobile-nav-overlay"
            className="fixed inset-0 z-50 md:hidden"
          >
            <motion.button
              type="button"
              aria-label="Close navigation overlay"
              onClick={() => setOpenedPath(null)}
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.2, ease: SCACE_EASE}}
              className="bg-brand-forest-deep/65 fixed inset-0 backdrop-blur-xs"
            />
            <motion.dialog
              key="mobile-drawer"
              open
              aria-modal="true"
              aria-label="Mobile Navigation Drawer"
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{duration: 0.24, ease: SCACE_EASE}}
              className="border-brand-border bg-brand-surface text-brand-ink fixed top-0 right-0 bottom-0 left-auto z-10 m-0 flex h-full max-h-none w-[min(86vw,340px)] max-w-none flex-col justify-between overflow-y-auto border-0 border-l p-0 shadow-xl"
            >
              <div className="flex flex-col">
                <div className="border-brand-border bg-brand-surface-sage flex h-16 items-center justify-between border-b px-4">
                  <Link
                    to="/"
                    onClick={() => setOpenedPath(null)}
                    className="flex items-center gap-2.5"
                  >
                    <div className="bg-brand-forest text-brand-lime flex h-8 w-8 shrink-0 items-center justify-center rounded-sm">
                      <Layers className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="font-headline text-headline-sm text-brand-ink">
                      {settings.brandName}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpenedPath(null)}
                    aria-label="Close navigation menu"
                    className="border-brand-border bg-brand-surface text-brand-ink flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5 p-4">
                  {mainNav.map((item) => {
                    if (!item.label || !isSafeHref(item.href)) {
                      return null;
                    }
                    const isActive =
                      pathname === item.href ||
                      (item.href === '/blogs' && pathname.startsWith('/blogs')) ||
                      (item.href === '/industries' && pathname.startsWith('/industries'));
                    return (
                      <SmartLink
                        key={`mobile-${item.href}-${item.label}`}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          setOpenedPath(null);
                          trackNavigationClick({
                            label: item.label,
                            destination: item.href,
                            area: 'mobile_drawer',
                          });
                        }}
                        className={`font-label text-label-lg flex min-h-[44px] items-center justify-between rounded-sm px-3.5 py-2.5 transition-colors duration-150 ${
                          isActive
                            ? 'bg-brand-surface-sage text-brand-forest border-brand-border border font-semibold'
                            : 'text-brand-ink hover:bg-brand-surface-sage'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="text-mono-sm text-brand-forest font-mono">Current</span>
                        )}
                      </SmartLink>
                    );
                  })}
                  {mobileExtraNav.map((item) => {
                    if (!item.label || !isSafeHref(item.href)) {
                      return null;
                    }
                    const isActive = pathname === item.href;
                    return (
                      <SmartLink
                        key={`mobile-extra-${item.href}-${item.label}`}
                        href={item.href}
                        onClick={() => {
                          setOpenedPath(null);
                          trackNavigationClick({
                            label: item.label,
                            destination: item.href,
                            area: 'mobile_drawer',
                          });
                        }}
                        className={`font-label text-label-lg flex min-h-[44px] items-center justify-between rounded-sm px-3.5 py-2.5 transition-colors duration-150 ${
                          isActive
                            ? 'bg-brand-surface-sage text-brand-forest border-brand-border border font-semibold'
                            : 'text-brand-ink hover:bg-brand-surface-sage'
                        }`}
                      >
                        <span>{item.label}</span>
                      </SmartLink>
                    );
                  })}
                </nav>
              </div>

              <div className="border-brand-border bg-brand-surface-sage flex flex-col gap-2.5 border-t p-4">
                {headerPrimaryCta?.label && isSafeHref(headerPrimaryCta.href) && (
                  <SmartLink
                    href={headerPrimaryCta.href}
                    onClick={() => {
                      setOpenedPath(null);
                      trackNavigationClick({
                        label: headerPrimaryCta.label,
                        destination: headerPrimaryCta.href,
                        area: 'mobile_drawer',
                      });
                    }}
                    className="bg-brand-forest text-brand-surface font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm text-center whitespace-nowrap transition-colors duration-150"
                  >
                    {headerPrimaryCta.label}
                  </SmartLink>
                )}
                {headerSecondaryCta?.label && isSafeHref(headerSecondaryCta.href) && (
                  <SmartLink
                    href={headerSecondaryCta.href}
                    onClick={() => {
                      setOpenedPath(null);
                      trackNavigationClick({
                        label: headerSecondaryCta.label,
                        destination: headerSecondaryCta.href,
                        area: 'mobile_drawer',
                      });
                    }}
                    className="border-brand-border bg-brand-surface text-brand-ink font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm border text-center whitespace-nowrap transition-colors duration-150"
                  >
                    {headerSecondaryCta.label}
                  </SmartLink>
                )}
              </div>
            </motion.dialog>
          </div>
        )}
      </AnimatePresence>

      <motion.main
        key={pathname}
        initial={{opacity: 0.96, y: 4}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.2, ease: SCACE_EASE}}
        className={mainClassName}
      >
        {children}
      </motion.main>

      {/* Footer */}
      {fullFooter ? (
        <footer className="bg-brand-forest-deep text-brand-on-dark px-6 pt-12 pb-8 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1060px] flex-col gap-10">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-3">
                <div className="flex items-center gap-2.5">
                  <div className="bg-brand-lime text-brand-on-lime flex h-7 w-7 items-center justify-center rounded-sm">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="font-headline text-headline-sm text-brand-on-dark">
                    {settings.brandName}
                  </span>
                </div>
                {settings.contactEmail && (
                  <p className="font-body text-body-sm text-brand-on-dark-muted">
                    {settings.contactEmail}
                  </p>
                )}
                {settings.contactPhone && (
                  <p className="text-mono-sm text-brand-on-dark-muted font-mono tabular-nums">
                    {settings.contactPhone}
                  </p>
                )}
              </div>

              {footerColumns.map((column, colIdx) => (
                <div
                  key={`${column.title}-${colIdx}`}
                  className={`flex flex-col gap-2.5 ${colIdx === 0 ? 'lg:col-span-3' : 'lg:col-span-2'}`}
                >
                  <span className="font-label text-label-md text-brand-on-dark">
                    {column.title}
                  </span>
                  {(Array.isArray(column.links) ? column.links : []).map((link) => {
                    if (!link.label || !isSafeHref(link.href)) {
                      return null;
                    }
                    return (
                      <SmartLink
                        key={`${link.href}-${link.label}`}
                        href={link.href}
                        onClick={() =>
                          trackNavigationClick({
                            label: link.label,
                            destination: link.href,
                            area: 'footer',
                          })
                        }
                        className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                      >
                        {link.label}
                      </SmartLink>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="border-brand-border-dark flex flex-col items-start justify-between gap-2 border-t pt-6 sm:flex-row sm:items-center">
              <span className="font-body text-body-sm text-brand-on-dark-muted">
                {settings.copyrightText}
              </span>
              <span className="text-mono-sm text-brand-on-dark-muted font-mono">
                {settings.regionsLabel}
              </span>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="bg-brand-forest-deep text-brand-on-dark px-6 pt-12 pb-8 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1060px] flex-col gap-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <div className="bg-brand-lime text-brand-on-lime flex h-7 w-7 items-center justify-center rounded-sm">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="font-headline text-headline-sm text-brand-on-dark">
                  {settings.brandName}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-5 sm:gap-6">
                {compactFooterLinks.map((link) => {
                  if (!link.label || !isSafeHref(link.href)) {
                    return null;
                  }
                  return (
                    <SmartLink
                      key={`compact-${link.href}-${link.label}`}
                      href={link.href}
                      className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                    >
                      {link.label}
                    </SmartLink>
                  );
                })}
              </div>
            </div>
            <div className="border-brand-border-dark flex flex-col items-start justify-between gap-2 border-t pt-6 sm:flex-row sm:items-center">
              <span className="font-body text-body-sm text-brand-on-dark-muted">
                {settings.copyrightText}
              </span>
              <span className="text-mono-sm text-brand-on-dark-muted font-mono">
                {settings.regionsLabel}
              </span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
