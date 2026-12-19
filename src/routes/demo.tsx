import {createFileRoute} from '@tanstack/react-router';
import {useServerFn} from '@tanstack/react-start';
import {CalendarDays, CheckCircle2} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {OptimizedImage} from '@/components/OptimizedImage';
import {SiteLayout} from '@/components/SiteLayout';
import {identifyUser, trackEvent} from '@/lib/posthog';
import {captureException} from '@/lib/sentry';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import {SEED_DEMO_PAGE, SEED_SITE_SETTINGS} from '@/sanity/seed';
import {getDemoPageFn, submitDemoLeadFn} from '@/server/cms.functions';

export const Route = createFileRoute('/demo')({
  loader: () => getDemoPageFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    const page = loaderData?.page ?? SEED_DEMO_PAGE;
    return mergeRouteSeo({
      sanitySeo: loaderData?.seo ?? page.seo,
      settings,
      fallbackTitle: 'Book a Live Demo — Scace Solutions Engineers',
      fallbackDescription:
        'Book a tailored 25-minute Scace walkthrough with our Nairobi solutions engineers for Scace POS, Production BOMs, Workforce Android, and KRA eTIMS.',
      path: '/demo',
      jsonLd: [
        buildOrganizationJsonLd(settings),
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Book Live Demo', path: '/demo'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: DemoPage,
});

function DemoPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const page = loaderData?.page ?? SEED_DEMO_PAGE;
  const submitLead = useServerFn(submitDemoLeadFn);

  const moduleOptions =
    page.moduleOptions.length > 0 ? page.moduleOptions : SEED_DEMO_PAGE.moduleOptions;
  const industryOptions =
    page.industryOptions.length > 0 ? page.industryOptions : SEED_DEMO_PAGE.industryOptions;
  const branchCountOptions =
    page.branchCountOptions.length > 0
      ? page.branchCountOptions
      : SEED_DEMO_PAGE.branchCountOptions;

  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [branchCount, setBranchCount] = useState(
    branchCountOptions[1] ?? branchCountOptions[0] ?? '3 – 10 locations',
  );
  const [industryFocus, setIndustryFocus] = useState<string>(
    industryOptions[0] ?? 'Bakery & Patisserie',
  );
  const [selectedModules, setSelectedModules] = useState<string[]>(() => moduleOptions.slice(0, 2));
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    leadId: string;
    persistedToSanity: boolean;
  } | null>(null);

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) => {
      const isSelected = prev.includes(mod);
      trackEvent('demo_module_toggled', {
        module: mod,
        action: isSelected ? 'deselected' : 'selected',
      });
      return isSelected ? prev.filter((item) => item !== mod) : [...prev, mod];
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }
    if (companyName.trim().length < 2) {
      setErrorMessage('Please enter your company name.');
      return;
    }
    if (selectedModules.length === 0) {
      setErrorMessage('Select at least one Scace option to cover.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitLead({
        data: {
          fullName: fullName.trim(),
          workEmail: workEmail.trim(),
          companyName: companyName.trim(),
          branchCount,
          industryFocus,
          selectedModules,
        },
      });
      if (!result.ok) {
        setErrorMessage(result.error || page.errorMessage);
        return;
      }
      setConfirmation({
        leadId: result.leadId,
        persistedToSanity: result.persistedToSanity,
      });
      trackEvent('demo_lead_submitted', {
        branchCount,
        industryFocus,
        moduleCount: selectedModules.length,
        modules: selectedModules,
        persistedToSanity: result.persistedToSanity,
      });
      identifyUser(workEmail.trim(), {
        name: fullName.trim(),
        company: companyName.trim(),
        branchCount,
        industryFocus,
      });
    } catch (err) {
      captureException(err, {
        scope: 'demo_form_submission',
        companyName: companyName.trim(),
      });
      setErrorMessage(page.errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteLayout
      settings={settings}
      mainClassName="flex-1 bg-brand-surface-sage hero-grid px-4 sm:px-8 lg:px-12 py-12 sm:py-14"
    >
      <div className="mx-auto grid max-w-[1060px] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Pitch */}
        <div className="flex flex-col gap-6 pt-2 lg:col-span-5">
          <div className="font-label text-label-sm text-brand-forest inline-flex items-center gap-1.5 font-semibold uppercase">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{page.heroEyebrow}</span>
          </div>

          <h1 className="font-headline text-headline-lg text-brand-ink text-balance">
            {page.heroHeadlinePrefix}{' '}
            <span className="decoration-brand-lime underline decoration-4 underline-offset-4">
              {page.heroHeadlineAccent}
            </span>{' '}
            {page.heroHeadlineSuffix}
          </h1>

          <p className="font-body text-body-md text-brand-ink-muted text-pretty">
            {page.heroDescription}
          </p>

          <div className="bg-brand-surface border-brand-border flex flex-col gap-2.5 rounded-md border p-5">
            <span className="font-label text-label-sm text-brand-forest uppercase">
              {page.agendaHeading}
            </span>
            {page.agendaBullets.map((bullet) => (
              <div
                key={bullet}
                className="font-body text-body-sm text-brand-ink flex items-center gap-2"
              >
                <CheckCircle2 className="text-success h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>

          <div className="bg-brand-surface border-brand-border flex flex-col gap-3 rounded-md border p-5">
            <div className="flex items-center gap-3">
              <OptimizedImage
                media={page.contactMedia}
                width={80}
                height={80}
                className="border-brand-border h-10 w-10 rounded-full border object-cover"
                fallbackClassName="w-10 h-10 rounded-full border border-brand-border text-label-sm"
              />
              <div>
                <p className="font-title text-title-md text-brand-ink">{page.contactName}</p>
                <p className="font-body text-body-sm text-brand-ink-muted">{page.contactRole}</p>
              </div>
            </div>
            <p className="text-mono-sm text-brand-ink-muted font-mono tabular-nums">
              {settings.contactEmail} · {settings.contactPhone}
            </p>
          </div>
        </div>

        {/* Right Demo Booking Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-brand-surface border-brand-border flex flex-col gap-5 rounded-lg border p-6 sm:p-8 lg:col-span-7"
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-sm text-brand-ink">{page.formHeading}</h2>
            {page.formSubheading && (
              <p className="font-body text-body-sm text-brand-ink-muted">{page.formSubheading}</p>
            )}
          </div>

          {confirmation && (
            <output className="border-success bg-success-container text-on-success-container flex items-center gap-2 rounded-sm border px-4 py-3">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md">
                {page.successTitle} {page.successMessage} ({workEmail})
              </span>
            </output>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="font-label text-label-md rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-red-900"
            >
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demoName" className="font-label text-label-md text-brand-ink">
                Full Name
              </label>
              <input
                id="demoName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Elena Rostova"
                className="border-brand-border bg-brand-surface font-body text-body-md text-brand-ink focus:border-brand-forest min-h-[44px] w-full rounded-sm border px-3.5 py-2.5 focus:ring-0"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demoEmail" className="font-label text-label-md text-brand-ink">
                Work Email
              </label>
              <input
                id="demoEmail"
                type="email"
                required
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="elena@company.co.ke"
                className="border-brand-border bg-brand-surface font-body text-body-md text-brand-ink focus:border-brand-forest min-h-[44px] w-full rounded-sm border px-3.5 py-2.5 focus:ring-0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demoCompany" className="font-label text-label-md text-brand-ink">
                Company Name
              </label>
              <input
                id="demoCompany"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Nairobi Bakehouse Ltd"
                className="border-brand-border bg-brand-surface font-body text-body-md text-brand-ink focus:border-brand-forest min-h-[44px] w-full rounded-sm border px-3.5 py-2.5 focus:ring-0"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demoBranches" className="font-label text-label-md text-brand-ink">
                Branches / Locations
              </label>
              <select
                id="demoBranches"
                value={branchCount}
                onChange={(e) => setBranchCount(e.target.value)}
                className="border-brand-border bg-brand-surface font-body text-body-md text-brand-ink focus:border-brand-forest min-h-[44px] w-full rounded-sm border px-3.5 py-2.5 focus:ring-0"
              >
                {branchCountOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="demoIndustry" className="font-label text-label-md text-brand-ink">
              Industry Vertical
            </label>
            <select
              id="demoIndustry"
              value={industryFocus}
              onChange={(e) => setIndustryFocus(e.target.value)}
              className="border-brand-border bg-brand-surface font-body text-body-md text-brand-ink focus:border-brand-forest min-h-[44px] w-full rounded-sm border px-3.5 py-2.5 focus:ring-0"
            >
              {industryOptions.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-brand-ink">
                Scace options you want to see
              </span>
              <span className="text-mono-sm text-brand-forest font-mono">
                Core Ledger included automatically
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {moduleOptions.map((mod) => {
                const checked = selectedModules.includes(mod);
                return (
                  <label
                    key={mod}
                    className="border-brand-border bg-brand-surface-sage flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border p-2.5"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleModule(mod)}
                      className="text-brand-forest h-4 w-4 rounded focus:ring-0"
                    />
                    <span className="font-body text-body-sm text-brand-ink">{mod}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-brand-forest text-brand-surface hover:bg-brand-forest-hover font-label text-label-lg mt-2 min-h-[48px] w-full rounded-sm py-3 transition-colors duration-150 disabled:opacity-60"
          >
            {submitting ? 'Booking Demo...' : page.submitButtonLabel}
          </button>
        </form>
      </div>
    </SiteLayout>
  );
}
