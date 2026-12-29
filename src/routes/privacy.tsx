import {createFileRoute, Link} from '@tanstack/react-router';
import {
  ArrowRight,
  Fingerprint,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {RevealBlock} from '@/components/MotionPrimitives';
import {SiteLayout} from '@/components/SiteLayout';
import {buildBreadcrumbJsonLd, buildOrganizationJsonLd, mergeRouteSeo} from '@/lib/seo';
import {SEED_PAGE_SEO, SEED_SITE_SETTINGS} from '@/sanity/seed';
import {getSiteSettingsFn} from '@/server/cms.functions';

const EFFECTIVE_DATE = 'December 29, 2026';

const ANDROID_PERMISSIONS = [
  {
    permission: 'Location (Approximate & Precise)',
    purpose:
      'Verifies that shift clock-ins and clock-outs happen inside the branch geofence configured by your employer.',
    collection: 'Used only when you open the app or actively perform a clock-in/out action.',
  },
  {
    permission: 'Biometric Hardware (Fingerprint / Face)',
    purpose:
      'Confirms your identity on-device before recording attendance or accessing shift logs.',
    collection:
      'Processed strictly by the Android OS keystore. Raw biometric templates never leave your device.',
  },
  {
    permission: 'Local Storage (Offline Sync Queue)',
    purpose:
      'Temporarily buffers clock-ins, task checklist updates, and swap requests when a branch loses connectivity.',
    collection: 'Stored on-device and synced to your organization workspace once reconnected.',
  },
  {
    permission: 'Camera & Photos (Optional)',
    purpose:
      'Supports optional barcode/QR scanning, checklist photo verification, or receipt/batch capture when initiated by the user.',
    collection: 'Permission-gated; accessed only while you actively scan or attach an image.',
  },
  {
    permission: 'Notifications (Optional)',
    purpose: 'Delivers shift reminders, roster updates, and supervisor swap approval alerts.',
    collection: 'Can be disabled at any time in Android system settings.',
  },
] as const;

const POLICY_SECTIONS = [
  {id: 'scope', label: '1. Scope & Services'},
  {id: 'information-collected', label: '2. Information We Collect'},
  {id: 'android-app', label: '3. Scace Android App Permissions'},
  {id: 'how-we-use', label: '4. How We Use Information'},
  {id: 'sharing', label: '5. Service Providers & Integrations'},
  {id: 'security-retention', label: '6. Security & Data Retention'},
  {id: 'deletion-rights', label: '7. Data Rights & Account Deletion'},
  {id: 'children', label: '8. Children’s Privacy'},
  {id: 'contact', label: '9. Updates & Contact'},
] as const;

export const Route = createFileRoute('/privacy')({
  loader: () => getSiteSettingsFn(),
  head: ({loaderData}) => {
    const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
    return mergeRouteSeo({
      sanitySeo: SEED_PAGE_SEO['/privacy'],
      settings,
      fallbackTitle: 'Privacy Policy — Scace Web Platform & Android App',
      fallbackDescription:
        'How Scace Operations Cloud collects, uses, protects, and deletes personal data across our website, cloud ERP/POS platform, and Scace Workforce Android app.',
      path: '/privacy',
      jsonLd: [
        buildOrganizationJsonLd(settings),
        buildBreadcrumbJsonLd(
          [
            {name: 'Home', path: '/'},
            {name: 'Privacy Policy', path: '/privacy'},
          ],
          settings.siteUrl,
        ),
      ],
    });
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const loaderData = Route.useLoaderData();
  const settings = loaderData?.settings ?? SEED_SITE_SETTINGS;
  const contactEmail = settings.contactEmail || 'info@scace.io';
  const contactPhone = settings.contactPhone || '+254 712 409 419';

  return (
    <SiteLayout settings={settings} fullFooter>
      {/* Hero */}
      <section className="bg-brand-surface-sage hero-grid border-brand-border border-b px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[1060px] flex-col gap-6">
          <RevealBlock immediate className="flex max-w-[760px] flex-col gap-4">
            <div className="text-mono-sm text-brand-forest flex flex-wrap items-center gap-2 font-mono font-semibold tracking-wider uppercase">
              <Link to="/" className="text-brand-ink-muted hover:text-brand-forest">
                Home
              </Link>
              <span aria-hidden="true" className="text-brand-border-dark/40">
                /
              </span>
              <span>Privacy Policy</span>
            </div>

            <h1 className="font-headline text-brand-ink text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:text-[2.5rem] lg:text-[2.75rem]">
              Privacy Policy for Scace Web, POS &amp; Android App
            </h1>

            <p className="font-body text-body-md text-brand-ink-muted max-w-[65ch] leading-relaxed text-pretty">
              This policy explains how {settings.brandName} Operations Cloud (&ldquo;Scace&rdquo;,
              &ldquo;we&rdquo;, &ldquo;our&rdquo;) handles personal information across{' '}
              <span className="text-brand-ink font-medium">scace.io</span>, our cloud ERP, POS, and
              production applications, and the{' '}
              <span className="text-brand-ink font-medium">Scace Workforce Android app</span>.
            </p>

            <div className="text-mono-sm text-brand-ink-muted border-brand-border/70 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-4 font-mono">
              <span>Effective Date: {EFFECTIVE_DATE}</span>
              <span>Applies to: Web, Desktop POS &amp; Android</span>
              <span>Region: Kenya · Uganda · Rwanda</span>
            </div>
          </RevealBlock>

          {/* Key Highlights Strip */}
          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
            <div className="bg-brand-surface border-brand-border flex items-start gap-3 rounded-lg border p-4">
              <ShieldCheck
                className="text-brand-forest mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-label text-label-md text-brand-ink">No Data Selling or Ads</p>
                <p className="font-body text-body-sm text-brand-ink-muted mt-0.5">
                  We never sell personal or workforce data or serve third-party advertising.
                </p>
              </div>
            </div>
            <div className="bg-brand-surface border-brand-border flex items-start gap-3 rounded-lg border p-4">
              <Fingerprint
                className="text-brand-forest mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-label text-label-md text-brand-ink">On-Device Biometrics</p>
                <p className="font-body text-body-sm text-brand-ink-muted mt-0.5">
                  Fingerprints stay inside the Android OS keystore and are never uploaded.
                </p>
              </div>
            </div>
            <div className="bg-brand-surface border-brand-border flex items-start gap-3 rounded-lg border p-4">
              <Trash2 className="text-brand-forest mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-label text-label-md text-brand-ink">Deletion on Request</p>
                <p className="font-body text-body-sm text-brand-ink-muted mt-0.5">
                  Users and employers can request access, export, or deletion at {contactEmail}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Index */}
      <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-[1060px] grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Table of Contents */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Privacy policy sections"
              className="bg-brand-surface-sage border-brand-border rounded-lg border p-4 lg:sticky lg:top-24"
            >
              <p className="text-mono-sm text-brand-forest mb-3 font-mono font-semibold uppercase">
                On this page
              </p>
              <ul className="flex flex-col gap-1.5">
                {POLICY_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="font-body text-body-sm text-brand-ink-muted hover:text-brand-forest block rounded-sm py-1 transition-colors"
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Policy Body */}
          <article className="flex flex-col gap-10 lg:col-span-9">
            <section id="scope" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                1. Scope &amp; Services
              </h2>
              <div className="font-body text-body-md text-brand-ink-muted flex flex-col gap-3 leading-relaxed">
                <p>
                  This Privacy Policy applies to all products and websites operated by{' '}
                  {settings.brandName} Operations Cloud, including our public website (
                  <span className="text-brand-ink">scace.io</span>), authentication portal (
                  <span className="text-brand-ink">auth.scace.io</span>), cloud ERP and production
                  suite, Scace POS desktop applications, and the{' '}
                  <span className="text-brand-ink">Scace Workforce Android app</span> (distributed
                  via Google Play and direct APK releases).
                </p>
                <p>
                  When a business uses Scace to manage its branches, employees, inventory, or
                  transactions, that business acts as the{' '}
                  <span className="text-brand-ink font-medium">Data Controller</span> and Scace
                  processes operational records on its behalf as a{' '}
                  <span className="text-brand-ink font-medium">Data Processor</span>. For website
                  inquiries, demo bookings, account administration, and service security, Scace acts
                  as the Data Controller.
                </p>
              </div>
            </section>

            <section id="information-collected" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                2. Information We Collect
              </h2>
              <div className="font-body text-body-md text-brand-ink-muted flex flex-col gap-3 leading-relaxed">
                <p>Depending on which Scace services you use, we may collect:</p>
                <ul className="flex list-disc flex-col gap-2 pl-5">
                  <li>
                    <span className="text-brand-ink font-medium">Account &amp; Profile Data:</span>{' '}
                    Full name, work email address, phone number, company name, role, branch
                    assignments, and sign-in credentials (including hashed POS terminal PINs).
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">
                      Workforce &amp; Attendance Data:
                    </span>{' '}
                    Shift schedules, clock-in and clock-out timestamps, branch geofence verification
                    status, completed shift checklists, and shift swap requests submitted through
                    the Android app or web console.
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">
                      Operational, Payment &amp; Fiscal Records:
                    </span>{' '}
                    Inventory movements, recipe/BOM batch logs, sales tickets, M-Pesa Daraja payment
                    references, and KRA eTIMS fiscal receipt metadata entered by your business.
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">
                      Demo &amp; Support Inquiries:
                    </span>{' '}
                    Details you submit via our demo request form (name, work email, company name,
                    branch count, industry focus, and selected Scace options) or email support.
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">
                      Device, Diagnostics &amp; Usage Telemetry:
                    </span>{' '}
                    Device model, operating system version, app version, crash reports, error logs,
                    and aggregated page/feature usage metrics used to maintain reliability and
                    performance.
                  </li>
                </ul>
              </div>
            </section>

            <section id="android-app" className="scroll-mt-24">
              <div className="mb-3 flex items-center gap-2.5">
                <Smartphone className="text-brand-forest h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-brand-ink">
                  3. Scace Android App Permissions &amp; Device Data
                </h2>
              </div>
              <p className="font-body text-body-md text-brand-ink-muted mb-5 leading-relaxed">
                The Scace Workforce Android app requests only the permissions required to deliver
                branch-verified attendance, offline resilience, and shift coordination. You can
                manage or revoke optional permissions at any time in your Android device settings.
              </p>

              <div className="border-brand-border overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead className="bg-brand-surface-sage border-brand-border border-b">
                    <tr>
                      <th className="font-label text-label-md text-brand-ink px-4 py-3">
                        Permission / Data Type
                      </th>
                      <th className="font-label text-label-md text-brand-ink px-4 py-3">
                        Purpose in Scace Android
                      </th>
                      <th className="font-label text-label-md text-brand-ink px-4 py-3">
                        How It Is Handled
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-brand-border divide-y">
                    {ANDROID_PERMISSIONS.map((item) => (
                      <tr key={item.permission} className="align-top">
                        <td className="font-label text-label-md text-brand-ink px-4 py-3.5">
                          {item.permission}
                        </td>
                        <td className="font-body text-body-sm text-brand-ink-muted px-4 py-3.5 leading-relaxed">
                          {item.purpose}
                        </td>
                        <td className="font-body text-body-sm text-brand-ink-muted px-4 py-3.5 leading-relaxed">
                          {item.collection}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-brand-surface-sage border-brand-border mt-4 flex items-start gap-3 rounded-lg border p-4">
                <MapPin className="text-brand-forest mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="font-body text-body-sm text-brand-ink-muted leading-relaxed">
                  <span className="text-brand-ink font-medium">Background Location Notice:</span>{' '}
                  The Scace Workforce Android app does not track employees continuously in the
                  background for advertising or unrelated profiling. Location checks occur when you
                  actively verify branch presence to clock in or out of a shift.
                </p>
              </div>
            </section>

            <section id="how-we-use" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                4. How We Use Information
              </h2>
              <ul className="font-body text-body-md text-brand-ink-muted flex list-disc flex-col gap-2 pl-5 leading-relaxed">
                <li>
                  Provide, operate, and synchronize Scace ERP, POS, Production, and Workforce apps.
                </li>
                <li>
                  Verify branch attendance, automate POS terminal PIN permissions during active
                  shifts, and replay offline queues reliably once devices reconnect.
                </li>
                <li>
                  Process M-Pesa payment callbacks, fiscalize KRA eTIMS receipts, and synchronize
                  accounting or store connectors that your organization enables.
                </li>
                <li>
                  Respond to demo requests, onboarding inquiries, and technical support tickets.
                </li>
                <li>
                  Monitor system uptime, prevent fraud or unauthorized access, debug crashes, and
                  improve product usability.
                </li>
                <li>Comply with applicable legal, tax, and regulatory obligations.</li>
              </ul>
            </section>

            <section id="sharing" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                5. Service Providers &amp; Integrations
              </h2>
              <div className="font-body text-body-md text-brand-ink-muted flex flex-col gap-3 leading-relaxed">
                <p>
                  We do not sell, rent, or trade your personal information. We share data only in
                  the following limited circumstances:
                </p>
                <ul className="flex list-disc flex-col gap-2 pl-5">
                  <li>
                    <span className="text-brand-ink font-medium">Your Employer / Workspace:</span>{' '}
                    Attendance, shift task, and POS activity recorded in Scace Workforce or POS is
                    visible to authorized managers and administrators within your organization’s
                    workspace.
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">
                      Infrastructure &amp; Diagnostics Providers:
                    </span>{' '}
                    Trusted cloud hosting, content management (Sanity CMS), crash reporting
                    (Sentry), and product analytics (PostHog) providers that process data strictly
                    under confidentiality and security commitments.
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">
                      Customer-Enabled Third-Party Integrations:
                    </span>{' '}
                    When your business enables integrations such as Safaricom M-Pesa Daraja, KRA
                    eTIMS, QuickBooks Online, Xero, Shopify, WooCommerce, WhatsApp, or Slack, only
                    the data required for that workflow is transmitted to the selected service.
                  </li>
                  <li>
                    <span className="text-brand-ink font-medium">Legal Requirements:</span> When
                    required by law, court order, or valid regulatory request in the jurisdictions
                    where we operate.
                  </li>
                </ul>
              </div>
            </section>

            <section id="security-retention" className="scroll-mt-24">
              <div className="mb-3 flex items-center gap-2.5">
                <Lock className="text-brand-forest h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-brand-ink">
                  6. Security &amp; Data Retention
                </h2>
              </div>
              <div className="font-body text-body-md text-brand-ink-muted flex flex-col gap-3 leading-relaxed">
                <p>
                  We protect information in transit using TLS/HTTPS encryption and enforce
                  role-based access controls, multi-tenant workspace isolation, and scoped server
                  credentials. No method of electronic transmission or storage is completely
                  infallible, so we continuously review our safeguards and monitor for anomalies.
                </p>
                <p>
                  We retain personal and operational data only for as long as needed to deliver the
                  services to your organization, fulfill demo or support requests, resolve disputes,
                  and meet statutory tax, payroll, or accounting retention requirements (such as
                  fiscal invoice records). When data is no longer required, we delete or anonymize
                  it securely.
                </p>
              </div>
            </section>

            <section id="deletion-rights" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                7. Your Data Rights &amp; Account Deletion
              </h2>
              <div className="font-body text-body-md text-brand-ink-muted flex flex-col gap-3 leading-relaxed">
                <p>
                  In line with the Kenya Data Protection Act, 2019 (and applicable laws in Uganda
                  and Rwanda), you have the right to be informed about how your data is processed,
                  to request access to or correction of your personal data, to object to certain
                  processing, to request data portability where applicable, and to request erasure
                  of your data.
                </p>
                <div className="bg-brand-forest-deep text-brand-on-dark rounded-lg p-5 sm:p-6">
                  <p className="font-label text-label-md text-brand-lime mb-2 font-semibold uppercase">
                    How to Request Account or Data Deletion
                  </p>
                  <p className="font-body text-body-sm text-brand-on-dark-muted leading-relaxed">
                    To delete your Scace account or request removal of personal data associated with
                    the Scace Workforce Android app or web platform, email{' '}
                    <a
                      href={`mailto:${contactEmail}?subject=Data%20Deletion%20Request`}
                      className="text-brand-on-dark font-medium underline underline-offset-2"
                    >
                      {contactEmail}
                    </a>{' '}
                    from your registered email address (or ask your workspace administrator to
                    submit the request on your behalf). We will verify your identity and process
                    deletion requests within 30 days, except where limited records must be retained
                    to comply with statutory fiscal or labor laws.
                  </p>
                </div>
              </div>
            </section>

            <section id="children" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                8. Children&apos;s Privacy
              </h2>
              <p className="font-body text-body-md text-brand-ink-muted leading-relaxed">
                Scace is a business-to-business operations and workforce platform intended strictly
                for businesses and adult workers (18 years and older). We do not knowingly collect
                personal information from children. If you believe a child has provided personal
                information to us, please contact{' '}
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-brand-forest font-medium hover:underline"
                >
                  {contactEmail}
                </a>{' '}
                so we can remove it promptly.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24">
              <h2 className="font-headline text-headline-md text-brand-ink mb-3">
                9. Changes to This Policy &amp; Contact Us
              </h2>
              <p className="font-body text-body-md text-brand-ink-muted mb-5 leading-relaxed">
                We may update this Privacy Policy as we introduce new platform capabilities or
                comply with evolving regulations. Material changes will be reflected by updating the
                effective date at the top of this page and, where appropriate, notifying workspace
                administrators or app users.
              </p>

              <div className="bg-brand-surface-sage border-brand-border grid grid-cols-1 gap-4 rounded-lg border p-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <span className="text-mono-sm text-brand-forest font-mono font-semibold uppercase">
                    Privacy &amp; Data Requests
                  </span>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-label text-label-md text-brand-ink hover:text-brand-forest inline-flex items-center gap-2"
                  >
                    <Mail className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{contactEmail}</span>
                  </a>
                  <a
                    href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                    className="text-mono-sm text-brand-ink-muted hover:text-brand-forest inline-flex items-center gap-2 font-mono tabular-nums"
                  >
                    <Phone className="text-brand-forest h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{contactPhone}</span>
                  </a>
                </div>
                <div className="flex flex-col justify-between gap-2">
                  <div>
                    <span className="text-mono-sm text-brand-forest font-mono font-semibold uppercase">
                      Operating Regions
                    </span>
                    <p className="font-body text-body-sm text-brand-ink-muted mt-1">
                      {settings.regionsLabel || 'Nairobi · Kampala · Kigali'}
                    </p>
                  </div>
                  <Link
                    to="/workforce"
                    className="text-brand-forest font-label text-label-sm inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Explore Scace Workforce Android</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          </article>
        </div>
      </section>
    </SiteLayout>
  );
}
