import {Link, useRouterState} from '@tanstack/react-router';
import {Layers, Menu, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useState, type ReactNode} from 'react';
import {SCACE_EASE, SCACE_SPRING} from '@/components/MotionPrimitives';
import {trackEvent, trackNavigationClick} from '@/lib/posthog';
import type {SiteSettingsData} from '@/lib/types';
import {SEED_SITE_SETTINGS} from '@/sanity/seed';

interface SiteLayoutProps {
  children: ReactNode;
  settings?: SiteSettingsData;
  fullFooter?: boolean;
  mainClassName?: string;
}

const NAV_LINKS = [
  {to: '/solutions', label: 'Solutions'},
  {to: '/industries', label: 'Industries'},
  {to: '/integrations', label: 'Integrations'},
  {to: '/pricing', label: 'Pricing'},
  {to: '/blogs', label: 'Blogs'},
] as const;

export function SiteLayout({
  children,
  settings = SEED_SITE_SETTINGS,
  fullFooter = false,
  mainClassName = 'flex-1 flex flex-col',
}: SiteLayoutProps) {
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const pathname = useRouterState({select: (s) => s.location.pathname});
  const mobileMenuOpen = openedPath === pathname;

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
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.to ||
                (item.to === '/blogs' && pathname.startsWith('/blogs')) ||
                (item.to === '/industries' && pathname.startsWith('/industries'));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() =>
                    trackNavigationClick({
                      label: item.label,
                      destination: item.to,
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
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <a
            href="https://auth.scace.io/sign-in"
            onClick={() =>
              trackNavigationClick({
                label: 'Log In',
                destination: 'https://auth.scace.io/sign-in',
                area: 'header',
              })
            }
            className="text-brand-ink-muted hover:text-brand-ink font-label text-label-md shrink-0 rounded-sm px-3 py-2 whitespace-nowrap transition-colors duration-150"
          >
            Log In
          </a>
          <a
            href="https://auth.scace.io/sign-up"
            onClick={() =>
              trackNavigationClick({
                label: 'Start Free Trial',
                destination: 'https://auth.scace.io/sign-up',
                area: 'header',
              })
            }
            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-md shrink-0 rounded-sm px-4 py-2 whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
          >
            Start Free Trial
          </a>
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
                  {NAV_LINKS.map((item) => {
                    const isActive =
                      pathname === item.to ||
                      (item.to === '/blogs' && pathname.startsWith('/blogs')) ||
                      (item.to === '/industries' && pathname.startsWith('/industries'));
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          setOpenedPath(null);
                          trackNavigationClick({
                            label: item.label,
                            destination: item.to,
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
                      </Link>
                    );
                  })}
                  <Link
                    to="/downloads"
                    onClick={() => {
                      setOpenedPath(null);
                      trackNavigationClick({
                        label: 'Download Apps',
                        destination: '/downloads',
                        area: 'mobile_drawer',
                      });
                    }}
                    className={`font-label text-label-lg flex min-h-[44px] items-center justify-between rounded-sm px-3.5 py-2.5 transition-colors duration-150 ${
                      pathname === '/downloads'
                        ? 'bg-brand-surface-sage text-brand-forest border-brand-border border font-semibold'
                        : 'text-brand-ink hover:bg-brand-surface-sage'
                    }`}
                  >
                    <span>Download Apps</span>
                  </Link>
                  <Link
                    to="/demo"
                    onClick={() => {
                      setOpenedPath(null);
                      trackNavigationClick({
                        label: 'Book Live Demo',
                        destination: '/demo',
                        area: 'mobile_drawer',
                      });
                    }}
                    className="text-brand-ink hover:bg-brand-surface-sage font-label text-label-lg flex min-h-[44px] items-center rounded-sm px-3.5 py-2.5 transition-colors duration-150"
                  >
                    Book Live Demo
                  </Link>
                </nav>
              </div>

              <div className="border-brand-border bg-brand-surface-sage flex flex-col gap-2.5 border-t p-4">
                <a
                  href="https://auth.scace.io/sign-up"
                  onClick={() => {
                    setOpenedPath(null);
                    trackNavigationClick({
                      label: 'Start Free Trial',
                      destination: 'https://auth.scace.io/sign-up',
                      area: 'mobile_drawer',
                    });
                  }}
                  className="bg-brand-forest text-brand-surface font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm text-center whitespace-nowrap transition-colors duration-150"
                >
                  Start Free Trial
                </a>
                <a
                  href="https://auth.scace.io/sign-in"
                  onClick={() => {
                    setOpenedPath(null);
                    trackNavigationClick({
                      label: 'Log In',
                      destination: 'https://auth.scace.io/sign-in',
                      area: 'mobile_drawer',
                    });
                  }}
                  className="border-brand-border bg-brand-surface text-brand-ink font-label text-label-md flex min-h-[44px] items-center justify-center rounded-sm border text-center whitespace-nowrap transition-colors duration-150"
                >
                  Log In
                </a>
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
                <p className="font-body text-body-sm text-brand-on-dark-muted">
                  {settings.contactEmail}
                </p>
                <p className="text-mono-sm text-brand-on-dark-muted font-mono tabular-nums">
                  {settings.contactPhone}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 lg:col-span-3">
                <span className="font-label text-label-md text-brand-on-dark">Solutions</span>
                <Link
                  to="/erp"
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Core Operations Ledger',
                      destination: '/erp',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Core Operations Ledger
                </Link>
                <Link
                  to="/pos"
                  onClick={() =>
                    trackNavigationClick({label: 'Scace POS', destination: '/pos', area: 'footer'})
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Scace POS
                </Link>
                <Link
                  to="/production"
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Scace Production',
                      destination: '/production',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Scace Production
                </Link>
                <Link
                  to="/workforce"
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Workforce Android',
                      destination: '/workforce',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Workforce Android
                </Link>
              </div>

              <div className="flex flex-col gap-2.5 lg:col-span-2">
                <span className="font-label text-label-md text-brand-on-dark">Industries</span>
                <Link
                  to="/industries/$slug"
                  params={{slug: 'bakery'}}
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Bakeries & Patisseries',
                      destination: '/industries/bakery',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Bakeries
                </Link>
                <Link
                  to="/industries/$slug"
                  params={{slug: 'restaurant'}}
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Restaurants & Cafes',
                      destination: '/industries/restaurant',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Restaurants &amp; Cafés
                </Link>
                <Link
                  to="/industries/$slug"
                  params={{slug: 'retail'}}
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Retail & Mini-Marts',
                      destination: '/industries/retail',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Retail &amp; Mini-Marts
                </Link>
                <Link
                  to="/industries/$slug"
                  params={{slug: 'manufacturing'}}
                  onClick={() =>
                    trackNavigationClick({
                      label: 'Manufacturing',
                      destination: '/industries/manufacturing',
                      area: 'footer',
                    })
                  }
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Manufacturing
                </Link>
              </div>

              <div className="flex flex-col gap-2.5 lg:col-span-2">
                <span className="font-label text-label-md text-brand-on-dark">Platform</span>
                <Link
                  to="/integrations"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Integrations
                </Link>
                <a
                  href="https://auth.scace.io/sign-in"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Scace Auth &amp; SSO
                </a>
                <Link
                  to="/solutions"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  All Options
                </Link>
                <Link
                  to="/downloads"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  App Downloads
                </Link>
              </div>

              <div className="flex flex-col gap-2.5 lg:col-span-2">
                <span className="font-label text-label-md text-brand-on-dark">Resources</span>
                <Link
                  to="/blogs"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Operations Blog
                </Link>
                <Link
                  to="/pricing"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Pricing
                </Link>
                <Link
                  to="/demo"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Book Live Demo
                </Link>
                <a
                  href="https://auth.scace.io/sign-up"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Free Trial
                </a>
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
                <Link
                  to="/"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Home
                </Link>
                <Link
                  to="/solutions"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Solutions
                </Link>
                <Link
                  to="/industries"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Industries
                </Link>
                <Link
                  to="/integrations"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Integrations
                </Link>
                <Link
                  to="/pricing"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Pricing
                </Link>
                <Link
                  to="/blogs"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Blogs
                </Link>
                <Link
                  to="/downloads"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Downloads
                </Link>
                <Link
                  to="/demo"
                  className="font-body text-body-sm text-brand-on-dark-muted hover:text-brand-on-dark"
                >
                  Get a Demo
                </Link>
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
