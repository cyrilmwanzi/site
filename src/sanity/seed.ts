import type {
  BlogPostItem,
  BlogsPageData,
  ComparisonRowItem,
  DemoPageData,
  DownloadsPageData,
  ErpPageData,
  HomePageData,
  IndustriesPageData,
  IndustryProfileItem,
  IntegrationItem,
  IntegrationsPageData,
  PageSeoDocument,
  PosPageData,
  PricingPageData,
  PricingTierItem,
  ProductionPageData,
  SiteSettingsData,
  SolutionModuleItem,
  SolutionsPageData,
  SuiteOperationalData,
  WorkforcePageData,
} from '@/lib/types';

export const SEED_SITE_SETTINGS: SiteSettingsData = {
  brandName: 'Scace',
  contactEmail: 'info@scace.io',
  contactPhone: '+254 712 409 419',
  regionsLabel: 'Nairobi · Kampala · Kigali',
  copyrightText: '© 2026 Scace Operations Cloud. All rights reserved.',
  siteUrl: 'https://scace.io',
  twitterHandle: '@scacecloud',
  defaultSeoTitle: 'Scace — One Platform to Run Your Business & Team',
  defaultSeoDescription:
    'Unify multi-branch inventory, M-Pesa-native POS registers, recipe-driven manufacturing, and Android shift rosters in one real-time operations platform.',
  mainNav: [
    {label: 'Solutions', href: '/solutions'},
    {label: 'Industries', href: '/industries'},
    {label: 'Integrations', href: '/integrations'},
    {label: 'Pricing', href: '/pricing'},
    {label: 'Blogs', href: '/blogs'},
  ],
  mobileExtraNav: [
    {label: 'Download Apps', href: '/downloads'},
    {label: 'Book Live Demo', href: '/demo'},
  ],
  headerSecondaryCta: {
    label: 'Log In',
    href: 'https://auth.scace.io/sign-in',
  },
  headerPrimaryCta: {
    label: 'Start Free Trial',
    href: 'https://auth.scace.io/sign-up',
  },
  footerColumns: [
    {
      title: 'Solutions',
      links: [
        {label: 'Core Operations Ledger', href: '/erp'},
        {label: 'Scace POS', href: '/pos'},
        {label: 'Scace Production', href: '/production'},
        {label: 'Workforce Android', href: '/workforce'},
      ],
    },
    {
      title: 'Industries',
      links: [
        {label: 'Bakeries', href: '/industries/bakery'},
        {label: 'Restaurants & Cafés', href: '/industries/restaurant'},
        {label: 'Retail & Mini-Marts', href: '/industries/retail'},
        {label: 'Manufacturing', href: '/industries/manufacturing'},
      ],
    },
    {
      title: 'Platform',
      links: [
        {label: 'Integrations', href: '/integrations'},
        {label: 'Scace Auth & SSO', href: 'https://auth.scace.io/sign-in'},
        {label: 'All Options', href: '/solutions'},
        {label: 'App Downloads', href: '/downloads'},
      ],
    },
    {
      title: 'Resources',
      links: [
        {label: 'Operations Blog', href: '/blogs'},
        {label: 'Pricing', href: '/pricing'},
        {label: 'Book Live Demo', href: '/demo'},
        {label: 'Privacy Policy', href: '/privacy'},
        {label: 'Free Trial', href: 'https://auth.scace.io/sign-up'},
      ],
    },
  ],
  compactFooterLinks: [
    {label: 'Home', href: '/'},
    {label: 'Solutions', href: '/solutions'},
    {label: 'Industries', href: '/industries'},
    {label: 'Integrations', href: '/integrations'},
    {label: 'Pricing', href: '/pricing'},
    {label: 'Blogs', href: '/blogs'},
    {label: 'Downloads', href: '/downloads'},
    {label: 'Get a Demo', href: '/demo'},
    {label: 'Privacy', href: '/privacy'},
  ],
  socialLinks: [],
  preFooter: {
    hidden: false,
    headlinePrefix: 'Discover the full scale of',
    headlineAccent: 'Scace',
    headlineSuffix: 'capabilities',
    description:
      'Onboard your first branch and POS registers in under 48 hours with live Kenyan team support.',
    primaryCtaLabel: 'Start 14-Day Free Trial',
    primaryCtaHref: 'https://auth.scace.io/sign-up',
    secondaryCtaLabel: 'Schedule Live Demo',
    secondaryCtaHref: '/demo',
  },
  seoOrganization: {
    legalName: 'Scace Operations Cloud',
    description:
      'Cloud POS and ERP platform with multi-branch inventory and a Ksh ledger, M-Pesa STK Push point of sale with KRA eTIMS receipts, recipe-driven manufacturing, and Android shift rosters.',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'POS and ERP software',
    operatingSystem: 'Web, Android',
    featureList: [
      'M-Pesa Daraja STK Push point of sale',
      'KRA eTIMS fiscal invoice signing',
      'Multi-branch inventory, purchase orders and stock transfers',
      'Recipe and bill-of-materials production with batch quality control',
      'Android workforce app with biometric clock-ins and checklists',
      'QuickBooks Online and Xero accounting sync',
      'REST API and signed webhooks',
    ],
    areaServed: ['KE', 'UG', 'RW'],
  },
};

export const SEED_PAGE_SEO: Record<string, PageSeoDocument> = {
  '/': {
    routePath: '/',
    pageLabel: 'Home Page',
    metaTitle: 'Scace — One Platform to Run Your Business & Team',
    metaDescription:
      'Run branches, factories, M-Pesa POS counters, and Android shift rosters on one built-in operations ledger across Kenya, Uganda, and Rwanda.',
    focusKeywords: [
      'Scace',
      'M-Pesa POS Kenya',
      'KRA eTIMS POS',
      'multi-branch inventory management',
      'bakery production BOM software',
    ],
    canonicalPath: '/',
  },
  '/privacy': {
    routePath: '/privacy',
    pageLabel: 'Privacy Policy',
    metaTitle: 'Privacy Policy — Scace Web Platform & Android App',
    metaDescription:
      'How Scace Operations Cloud collects, uses, protects, and deletes personal data across our website, cloud ERP/POS platform, and Scace Workforce Android app.',
    focusKeywords: [
      'Scace privacy policy',
      'Scace Android app privacy',
      'Scace data protection',
      'Kenya Data Protection Act',
    ],
    canonicalPath: '/privacy',
  },
  '/solutions': {
    routePath: '/solutions',
    pageLabel: 'Solutions Suite',
    metaTitle: 'Solutions — Scace Modular Apps & Core Ledger',
    metaDescription:
      'Explore Scace POS, Production BOMs, Workforce Android, Automated Procurement, KRA eTIMS Finance, and Zero-Trust Governance built on one core platform.',
    focusKeywords: [
      'Scace solutions',
      'M-Pesa STK Push POS',
      'recipe BOM manufacturing',
      'Workforce Android shift app',
      'KRA eTIMS automation',
    ],
    canonicalPath: '/solutions',
  },
  '/industries': {
    routePath: '/industries',
    pageLabel: 'Industries Hub',
    metaTitle: 'Industries — Built for Bakeries, Restaurants & Retail',
    metaDescription:
      'See how Scace adapts to bakeries, restaurants, mini-marts, and food manufacturers with real-time stock control, M-Pesa checkout, and shift tracking.',
    focusKeywords: [
      'bakery software Kenya',
      'restaurant POS M-Pesa',
      'retail inventory management',
      'food manufacturing BOM',
    ],
    canonicalPath: '/industries',
  },
  '/integrations': {
    routePath: '/integrations',
    pageLabel: 'Integrations Directory',
    metaTitle: 'Integrations — M-Pesa, KRA eTIMS, QuickBooks & API',
    metaDescription:
      'Connect M-Pesa Daraja, KRA eTIMS, QuickBooks Online, Xero, Shopify, WhatsApp Business, and HMAC webhooks directly into your daily operations.',
    focusKeywords: ['M-Pesa Daraja integration', 'KRA eTIMS API', 'QuickBooks Kenya sync'],
    canonicalPath: '/integrations',
  },
  '/pricing': {
    routePath: '/pricing',
    pageLabel: 'Pricing Plans',
    metaTitle: 'Pricing in Ksh — Scace Starter, Growth & Enterprise',
    metaDescription:
      'Transparent monthly and annual Ksh pricing with the core multi-branch ledger included across every tier and a 14-day guided sandbox trial.',
    focusKeywords: ['Scace pricing Ksh', 'Kenya POS pricing', 'multi-branch operations pricing'],
    canonicalPath: '/pricing',
  },
  '/pos': {
    routePath: '/pos',
    pageLabel: 'Scace POS',
    metaTitle: 'Scace POS — M-Pesa STK Push & KRA eTIMS Counter App',
    metaDescription:
      'Sub-second counter checkout with native M-Pesa Daraja STK Push, KRA eTIMS QR fiscalization, held customer carts, and branch stock receiving.',
    focusKeywords: ['Scace POS', 'M-Pesa STK Push till', 'KRA eTIMS receipt'],
    canonicalPath: '/pos',
  },
  '/production': {
    routePath: '/production',
    pageLabel: 'Scace Production',
    metaTitle: 'Scace Production — Recipe BOMs, Lines & Batch QC',
    metaDescription:
      'Automate raw-material deduction from multi-level recipes, track bakery and factory line progress, and enforce batch quality sign-offs.',
    focusKeywords: ['Scace Production', 'bakery BOM software', 'batch yield tracking'],
    canonicalPath: '/production',
  },
  '/workforce': {
    routePath: '/workforce',
    pageLabel: 'Workforce Android',
    metaTitle: 'Workforce Android — Biometric Shifts & Floor Tasks',
    metaDescription:
      'Manage geofenced biometric clock-ins, weekly shift schedules, guided floor checklists, and one-tap supervisor shift swap approvals.',
    focusKeywords: ['Scace Workforce Android', 'retail shift roster app', 'biometric clock in'],
    canonicalPath: '/workforce',
  },
  '/demo': {
    routePath: '/demo',
    pageLabel: 'Book Live Demo',
    metaTitle: 'Book a Live Demo — Scace Solutions Engineers',
    metaDescription:
      'Schedule a 25-minute tailored Scace walkthrough for your bakery, restaurant, retail outlets, or factory with our Nairobi engineering team.',
    focusKeywords: ['Scace live demo', 'Nairobi POS walkthrough'],
    canonicalPath: '/demo',
  },
  '/blogs': {
    routePath: '/blogs',
    pageLabel: 'Operations Playbooks',
    metaTitle: 'Operations Playbooks & Engineering Blog — Scace',
    metaDescription:
      'Field guides on M-Pesa Daraja settlement, KRA eTIMS signing, inter-branch stock transfers, bakery BOM yields, and Android floor checklists.',
    focusKeywords: ['Scace blog', 'M-Pesa reconciliation guide', 'eTIMS retail compliance'],
    canonicalPath: '/blogs',
  },
  '/erp': {
    routePath: '/erp',
    pageLabel: 'Core Operations Ledger',
    metaTitle: 'Core Operations Ledger — Multi-Branch Stock & Transfers | Scace',
    metaDescription:
      'Live multi-branch inventory valuation, inter-branch stock transfer approvals, and purchase order tracking in Ksh.',
    focusKeywords: ['Scace ERP', 'multi-branch stock ledger', 'inter-branch stock transfers Kenya'],
    canonicalPath: '/erp',
  },
  '/downloads': {
    routePath: '/downloads',
    pageLabel: 'App Downloads',
    metaTitle: 'Download Scace Apps — Android APK & Scace POS Desktop Installers',
    metaDescription:
      'Download the latest verified Scace Android APK and Scace POS desktop installers for Windows, macOS, and Linux directly from Scace.',
    focusKeywords: ['Scace download', 'Scace Android APK', 'Scace POS desktop installer'],
    canonicalPath: '/downloads',
  },
};

export const SEED_HOME_PAGE: HomePageData = {
  heroEyebrow: 'BUILT FOR FAST OPERATIONS',
  heroHeadlinePrefix: 'One unified platform to',
  heroHeadlineAccent: 'run',
  heroHeadlineSuffix: 'your branches, factory & team',
  heroDescription:
    'Replace disconnected spreadsheets and legacy tills. Scace connects multi-branch inventory, M-Pesa-native POS registers, recipe-driven manufacturing, Android shift rosters, and enterprise authentication in one real-time ledger.',
  primaryCtaLabel: 'Start 14-Day Free Trial',
  primaryCtaTo: 'https://auth.scace.io/sign-up',
  secondaryCtaLabel: 'Schedule Live Demo',
  secondaryCtaTo: '/demo',
  partnerCaption: 'Powering 148+ high-volume\nretail & manufacturing teams',
  partners: ['M-PESA', 'KRA eTIMS', 'Nairobi Bakehouse', 'Savannah Mart', 'Rift Logistics'],
  avatars: [
    {
      id: 'elena',
      name: 'Elena Rostova',
      role: 'Head of Operations',
      initials: 'ER',
      positionClass: 'left-6 top-6',
      arrowDirection: 'left',
      media: {
        fallbackKey: 'elenaAvatar',
        fallbackInitials: 'ER',
        alt: 'Elena Rostova, Head of Operations',
      },
    },
    {
      id: 'marcus',
      name: 'Marcus Vance',
      role: 'Solutions Lead',
      initials: 'MV',
      positionClass: 'right-6 top-8',
      arrowDirection: 'right',
      media: {
        fallbackKey: 'marcusAvatar',
        fallbackInitials: 'MV',
        alt: 'Marcus Vance, Solutions Lead',
      },
    },
    {
      id: 'amina',
      name: 'Amina Wanjiku',
      role: 'Operations Lead',
      initials: 'AW',
      positionClass: 'left-16 bottom-16',
      arrowDirection: 'left',
      media: {
        fallbackKey: 'aminaAvatar',
        fallbackInitials: 'AW',
        alt: 'Amina Wanjiku, Operations Lead',
      },
    },
    {
      id: 'sk',
      name: 'Samuel Kamau',
      role: 'Floor Supervisor',
      initials: 'SK',
      positionClass: 'right-16 bottom-16',
      arrowDirection: 'right',
      isMonogramOnly: true,
      media: {
        fallbackInitials: 'SK',
        alt: 'Samuel Kamau',
      },
    },
  ],
  suiteSectionNumber: '01.',
  suiteEyebrow: 'OPERATIONAL SUITE',
  suiteHeadline: 'Purpose-built architecture for every stage of your operation',
  suiteDescription:
    'Every stock movement, counter sale, batch yield, and staff clock-in writes to Scace’s built-in central ledger—with zero manual reconciliation.',
  suiteTabLabels: ['Core Ledger', 'POS & Alerts', 'Floor & Shifts'],
  erpCardTitle: 'Core Multi-Branch Inventory & Ledger',
  erpCardDescription:
    'Included in every Scace workspace: centralize procurement, inter-branch stock transfers, supplier payables, and Ksh financial ledgers with full audit visibility.',
  erpBranchLabel: 'Central Hub · Nairobi',
  erpGrowthBadge: '+18.4% MoM',
  erpCtaLabel: 'Open Core Ledger Workspace',
  erpCtaTo: '/erp',
  erpMonthlyRevenue: [
    {month: 'Mar', amountKsh: 2650000, label: 'Ksh 2.65M', branchesActive: 3},
    {month: 'Apr', amountKsh: 3420000, label: 'Ksh 3.42M', branchesActive: 3},
    {month: 'May', amountKsh: 2180000, label: 'Ksh 2.18M', branchesActive: 3},
    {month: 'Jun', amountKsh: 3100000, label: 'Ksh 3.10M', branchesActive: 4},
    {month: 'Jul', amountKsh: 4800000, label: 'Ksh 4.8M', branchesActive: 4, highlighted: true},
    {month: 'Aug', amountKsh: 2740000, label: 'Ksh 2.74M', branchesActive: 4},
    {month: 'Sep', amountKsh: 3560000, label: 'Ksh 3.56M', branchesActive: 4},
    {month: 'Oct', amountKsh: 1980000, label: 'Ksh 1.98M', branchesActive: 4},
    {month: 'Nov', amountKsh: 3250000, label: 'Ksh 3.25M', branchesActive: 4},
  ],
  posCardTitle: 'Scace POS & Automated Alerts',
  posCardDescription:
    'Sub-second counter checkout with native M-Pesa STK Push, KRA eTIMS fiscalization, held orders, and instant low-stock notifications.',
  posCtaLabel: 'Open POS',
  posCtaTo: '/pos',
  posChannels: [
    {
      id: 'mpesa-stk',
      label: 'M-Pesa STK Push settlement',
      description: 'Auto-reconcile till payments against counter invoices.',
      enabled: true,
    },
    {
      id: 'low-stock',
      label: 'Low-stock & transfer arrivals',
      description: 'Notify branch leads when SKU stock drops below par.',
      enabled: true,
    },
    {
      id: 'pin-handoff',
      label: 'Cashier PIN shift handoffs',
      description: 'Require 4-digit supervisor PIN at drawer closeout.',
      enabled: false,
    },
  ],
  workforceCardTitle: 'Production & Workforce App',
  workforceCardDescription:
    'Automate BOM raw-material deduction, monitor floor stations, and coordinate staff shifts, tasks, and approvals on Android.',
  productionCtaLabel: 'View Floor',
  productionCtaTo: '/production',
  workforceCtaLabel: 'Preview Android Shift Roster',
  workforceCtaTo: '/workforce',
  floorFeed: [
    {
      id: 'feed-1',
      authorName: 'Elena Rostova · Line B QA',
      role: 'Line B QA',
      timestamp: '11:18',
      message: 'Batch #B-409 moisture & seal QC passed (98.4% yield).',
      media: {
        fallbackKey: 'elenaAvatar',
        fallbackInitials: 'ER',
        alt: 'Elena Rostova',
      },
    },
    {
      id: 'feed-2',
      authorName: 'Marcus Vance · Supervisor',
      role: 'Supervisor',
      timestamp: '10:42',
      message: 'Approved Friday shift coverage via Scace Workforce Android.',
      media: {
        fallbackKey: 'marcusAvatar',
        fallbackInitials: 'MV',
        alt: 'Marcus Vance',
      },
    },
  ],
  opsEyebrow: '02. End-to-End Operations',
  opsHeadline: 'Four integrated modules, one unified ledger',
  opsDescription: 'Explore full architecture',
  pillarModules: [
    {
      id: 'pillar-erp',
      code: '01',
      title: 'Core Stock Ledger',
      description:
        'Built-in inter-branch transfers, automated supplier POs, and weighted-average Ksh inventory valuation.',
      metricLabel: 'Included in Scace',
      metricValue: 'Included in Scace',
      ctaLabel: 'Open Core Ledger',
      ctaTo: '/erp',
    },
    {
      id: 'pillar-pos',
      code: '02',
      title: 'Scace POS',
      description:
        'Sub-second counter checkout with synchronous M-Pesa Daraja STK Push and KRA eTIMS QR fiscal signing.',
      metricLabel: '1.4s Avg Checkout',
      metricValue: '1.4s Avg Checkout',
      ctaLabel: 'Open POS',
      ctaTo: '/pos',
    },
    {
      id: 'pillar-production',
      code: '03',
      title: 'Scace Production',
      description:
        'Multi-level recipe Bills of Materials with automated raw-ingredient drawdowns and line yield tracking.',
      metricLabel: '98.4% Batch Yield',
      metricValue: '98.4% Batch Yield',
      ctaLabel: 'Open Production',
      ctaTo: '/production',
    },
    {
      id: 'pillar-workforce',
      code: '04',
      title: 'Workforce Android',
      description:
        'Geofenced biometric clock-ins, shift swap approvals, and guided opening/closing checklists for branch staff.',
      metricLabel: 'Geofenced Shift App',
      metricValue: 'Geofenced Shift App',
      ctaLabel: 'Open Workforce',
      ctaTo: '/workforce',
    },
  ],
  integrationsSectionNumber: '03.',
  integrationsEyebrow: 'INTEGRATIONS',
  integrationsHeadline: "Don't replace. Integrate.",
  integrationsDescription:
    'Connect M-Pesa Daraja, KRA eTIMS, QuickBooks, Shopify, and WhatsApp Business directly into your daily operations.',
  integrationFilterLabels: ['All', 'Payments & Tax', 'Accounting', 'Messaging & API'],
  integrationsCtaLabel: 'Browse all 9 certified connectors',
  integrationsCtaTo: '/integrations',
  testimonialBadge: '3 hrs → 10 min closeout',
  testimonialQuote:
    '“Scace cut our end-of-day stock reconciliation from three hours to ten minutes while linking our bakery floor, POS counters, and Android shift rosters.”',
  testimonialAuthor: 'Elena Rostova',
  testimonialRole: 'Head of Operations, Nairobi Bakehouse',
  testimonialMedia: {
    fallbackKey: 'elenaAvatar',
    fallbackInitials: 'ER',
    alt: 'Elena Rostova, Head of Operations at Nairobi Bakehouse',
  },
  complianceLine: 'SAML 2.0 SSO · Role-scoped audit trail · TLS encrypted',
  stats: [
    {value: '148+', label: 'Active Organizations'},
    {value: '50K+', label: 'Daily POS & Stock Events'},
    {value: '99.95%', label: 'Platform Uptime SLA'},
  ],
  industriesEyebrow: '05. INDUSTRY PLAYBOOKS',
  industriesHeadline: 'Configured for bakeries, restaurants, retail & plants',
  industriesCtaLabel: 'Explore all industry guides',
  industriesCtaTo: '/industries',
  industryCardCtaLabel: 'See how Scace fits',
  preFooterHeadlinePrefix: 'Discover the full scale of',
  preFooterHeadlineAccent: 'Scace',
  preFooterHeadlineSuffix: 'capabilities',
  preFooterDescription:
    'Onboard your first branch and POS registers in under 48 hours with live Kenyan team support.',
  preFooterPrimaryCtaLabel: 'Start 14-Day Free Trial',
  preFooterPrimaryCtaTo: 'https://auth.scace.io/sign-up',
  preFooterSecondaryCtaLabel: 'Schedule Live Demo',
  preFooterSecondaryCtaTo: '/demo',
  showcaseMedia: {
    fallbackKey: 'scaceShowcase',
    fallbackInitials: 'SC',
    alt: 'Sunlit Nairobi bakery and retail counter running Scace POS and inventory',
  },
  aboutSummary:
    'Scace is a cloud POS and ERP platform for retail, food, and manufacturing teams across Kenya, Uganda, and Rwanda. It combines multi-branch inventory and a Ksh ledger, M-Pesa Daraja STK Push checkout with KRA eTIMS fiscal receipts, recipe-driven production BOMs, and an Android workforce app. Plans start at Ksh 6,500 per month with a 14-day free trial.',
  faqHeading: 'Scace POS & ERP: common questions',
  faqs: [
    {
      question: 'Does Scace support M-Pesa STK Push and KRA eTIMS out of the box?',
      answer:
        'Yes. Scace POS triggers native M-Pesa Daraja STK Push callbacks directly against open carts and signs KRA eTIMS Control Unit QR receipts synchronously at settlement.',
    },
    {
      question: 'How much does Scace cost per month?',
      answer:
        'Plans start at Ksh 6,500/month for Starter (1 branch, 2 POS terminals), Ksh 18,500/month for Growth (up to 5 branches, 10 terminals, Production BOMs included), and Ksh 45,000/month for Enterprise with unlimited branches and SAML SSO. Annual billing saves 20%.',
    },
    {
      question: 'Do I need a separate ERP connector to run stock and production?',
      answer:
        'No. Multi-branch inventory, supplier purchase orders, inter-branch transfers, and the weighted-average Ksh ledger are built into the core Scace platform—included on every tier.',
    },
  ],
  seo: SEED_PAGE_SEO['/'],
};

export const SEED_WORKFORCE_PAGE: WorkforcePageData = {
  heroEyebrow: 'SCACE WORKFORCE ANDROID',
  heroHeadlinePrefix: 'Keep every branch shift,',
  heroHeadlineAccent: 'checklist',
  heroHeadlineSuffix: '& swap aligned on Android',
  heroDescription:
    'Built for fast-moving counter cashiers, 5 AM bakers, kitchen teams, and depot dispatchers. Enforce geofenced biometric clock-ins, guide opening and closing checklists, approve shift swaps in one tap, and keep working offline in low-signal commissaries.',
  primaryCtaLabel: 'Start 14-Day Workforce Trial',
  secondaryCtaLabel: 'Try Android Preview',
  androidVersionBadge: 'Android 10+ · Offline Sync Ready',
  deviceBranchLabel: 'Westlands Retail · Nairobi',
  featuresEyebrow: 'FLOOR OPERATIONS ON ANDROID',
  featuresHeadline: 'Designed so frontline teams adopt it in ten minutes',
  featuresDescription:
    'Replace WhatsApp roster threads and clipboard sign-in sheets with structured mobile workflows connected straight to Scace POS and payroll.',
  features: [
    {
      id: 'wf-geofence',
      tag: '01 · ATTENDANCE & PAYROLL',
      title: 'Branch-Geofenced Biometric Clock-Ins',
      description:
        'Staff clock in using Android fingerprint or face unlock only inside your verified branch radius—ending buddy punching and exporting clean Ksh shift hours.',
      metricLabel: 'Payroll Prep Speed',
      metricValue: '4x Faster',
    },
    {
      id: 'wf-checklists',
      tag: '02 · OPENING & CLOSING SOPs',
      title: 'Guided Floor Checklists by Station',
      description:
        'Surface time-windowed tasks automatically at shift start: preheat deck ovens, verify KRA eTIMS thermal rolls, log cold-room temps, and count cash floats.',
      metricLabel: 'SOP Completion',
      metricValue: '98.6%',
    },
    {
      id: 'wf-swaps',
      tag: '03 · ROSTERS & POS PIN SYNC',
      title: 'One-Tap Shift Swaps with Automatic POS Access',
      description:
        'Peers propose shift coverage right on Android. When a branch supervisor approves, the replacement cashier inherits terminal PIN permissions for that exact window.',
      metricLabel: 'Approval Latency',
      metricValue: '< 15 sec',
    },
    {
      id: 'wf-offline',
      tag: '04 · FIELD RELIABILITY',
      title: 'Offline-Tolerant Queue for Basements & Depots',
      description:
        'Walk-in chillers and basement bakeries drop cellular signal. Workforce Android persists timestamps and task completions locally and replays cleanly once online.',
      metricLabel: 'Data Loss Tolerance',
      metricValue: '0 Dropped',
    },
  ],
  floorConsoleEyebrow: 'SUPERVISOR CONSOLE & ROSTER',
  floorConsoleHeadline: 'Live shift attendance & floor readiness across branches',
  floorConsoleDescription:
    'Test how managers monitor biometric clock-ins, verify completed checklists, and authorize pending shift swaps across East African outlets.',
  checklistTemplates: [
    {
      id: 'chk-1',
      title: 'Verify KRA eTIMS CU unit online & thermal paper loaded',
      windowLabel: '07:15 EAT',
      station: 'Till 01 & Till 02',
      completed: true,
    },
    {
      id: 'chk-2',
      title: 'Confirm cold-room dairy sensor between 2°C – 4°C',
      windowLabel: '07:30 EAT',
      station: 'Back Chiller',
      completed: true,
    },
    {
      id: 'chk-3',
      title: 'Verify incoming Central Hub croissant manifest (TRF-418)',
      windowLabel: '08:00 EAT',
      station: 'Receiving Bay',
      completed: false,
    },
    {
      id: 'chk-4',
      title: 'Mid-day M-Pesa STK float & drawer variance check',
      windowLabel: '13:00 EAT',
      station: 'Floor Supervisor',
      completed: false,
    },
  ],
  proofEyebrow: 'IN THE FIELD · CUSTOMER PROOF',
  proofQuote:
    '“WhatsApp shift swaps used to leave tills locked or opening checklists skipped. With Scace Workforce Android, every cashier clocks in at the door and knows their exact tasks before the morning rush.”',
  proofAuthor: 'Amina Wanjiku',
  proofRole: 'Operations Lead, Savannah Mart · Nairobi',
  proofMedia: {
    fallbackKey: 'aminaAvatar',
    fallbackInitials: 'AW',
    alt: 'Amina Wanjiku, Operations Lead at Savannah Mart',
  },
  downloadsHeading: 'Download the latest Scace Android APK',
  downloadsDescription:
    'Sideload or distribute via MDM straight from our verified GitHub release artifacts.',
  ctaEyebrow: 'DEPLOY TO YOUR TEAM',
  ctaHeadline: 'Roll out Workforce Android across every branch in one afternoon',
  ctaDescription:
    'Included free inside every Starter, Growth, and Enterprise Scace plan with zero extra per-device licensing.',
  ctaPrimaryLabel: 'Start 14-Day Free Trial',
  ctaPrimaryTo: 'https://auth.scace.io/sign-up',
  ctaSecondaryLabel: 'Book Guided Team Walkthrough',
  ctaSecondaryTo: '/demo',
  showcaseMedia: {
    fallbackKey: 'scaceShowcase',
    fallbackInitials: 'SC',
    alt: 'Retail floor team coordinating shifts and checklists on Scace Workforce Android',
  },
  seo: SEED_PAGE_SEO['/workforce'],
};

export const SEED_SOLUTIONS: SolutionModuleItem[] = [
  {
    id: 'pos',
    slug: 'pos',
    code: '01 · SCACE POS',
    category: 'Front-of-House & Retail',
    title: 'High-Speed Counter Checkout & Branch Receiving',
    description:
      'Built for busy counters and multi-till outlets. Trigger instant M-Pesa Daraja STK Push prompts, calculate split cash/card change, park and resume customer carts, and accept incoming branch transfers with inline QC sign-off.',
    highlights: [
      'Synchronous M-Pesa STK Push matching with zero manual till SMS checking',
      'Instant KRA eTIMS QR fiscal invoice signing at receipt print',
      'Offline-tolerant cart hold/resume & supervisor PIN drawer handoffs',
    ],
    tags: ['M-Pesa STK Push', 'KRA eTIMS QR', 'Held Orders', 'Branch Stock QC'],
    metricLabel: 'M-Pesa STK Push',
    metricBadge: '99.8% Settled',
    metricValue: 'Ksh 4,250.00',
    metricSubtext: 'Avg checkout 1.4s · eTIMS signed',
    ctaLabel: 'Launch POS Register',
    ctaTo: '/pos',
    darkAccent: true,
  },
  {
    id: 'production',
    slug: 'production',
    code: '02 · SCACE PRODUCTION',
    category: 'Manufacturing & Supply',
    title: 'Recipe-Driven Manufacturing & Batch Yield QC',
    description:
      'Standardize commissaries, bakeries, and assembly lines with nested Bills of Materials (BOMs) that automatically deduct raw ingredients from central stock, monitor oven/line progress, and enforce batch quality checks before POS release.',
    highlights: [
      'Multi-level sub-assembly BOMs for dough mixes, sauces, and packaged SKUs',
      'Automatic Ksh weighted-average raw ingredient drawdown on batch start',
      'Moisture, weight, and visual QA sign-off blocking defective output',
    ],
    tags: ['Recipes & BOMs', 'Stations & Lines', 'Work Orders & QC'],
    metricLabel: 'Batch #B-409 Yield',
    metricBadge: 'Line B',
    metricValue: '98.4%',
    metricSubtext: '4 Active Lines · 0 Failed QC Batches',
    ctaLabel: 'Open Production Floor',
    ctaTo: '/production',
  },
  {
    id: 'workforce',
    slug: 'workforce',
    code: '03 · WORKFORCE ANDROID',
    category: 'People & Compliance',
    title: 'Shifts, Floor Checklists & Biometric Attendance',
    description:
      'Coordinate counter cashiers, bakers, kitchen staff, and warehouse dispatchers on one Android companion app with geofenced biometric clock-ins, weekly rosters, opening/closing task checklists, and one-tap shift swaps.',
    highlights: [
      'Branch geofenced biometric clock-ins exported directly for payroll',
      'Guided shift checklists for oven temps, eTIMS checks, and shelf counts',
      'One-tap supervisor shift swap approvals synced with POS PIN permissions',
    ],
    tags: ['Shift Rosters', 'Task Checklists', 'Biometric Clock-In'],
    metricLabel: 'Active Shift Roster',
    metricBadge: 'Android App',
    metricValue: '24 Staff',
    metricSubtext: 'Live across 4 East African branches',
    ctaLabel: 'Preview Android App',
    ctaTo: '/workforce',
  },
  {
    id: 'procurement',
    slug: 'procurement',
    code: '04 · REPLENISHMENT & PROCUREMENT',
    category: 'Manufacturing & Supply',
    title: 'Automated Supplier POs & Two-Step Branch Transfers',
    description:
      'Never run out of flour, dairy, or fast-moving retail SKUs. Trigger automated par-level purchase orders, dispatch van manifests to regional branches, and track in-transit vs. received stock with discrepancy alerts.',
    highlights: [
      'Dynamic par-level reorder alerts triggered by real-time POS velocity',
      'Dispatch reserve vs. destination QC receiving to stop ghost inventory',
      'Supplier price-variance audit trail & WhatsApp PO PDF dispatch',
    ],
    tags: ['Par-Level Alerts', 'Supplier POs', 'In-Transit QC'],
    metricLabel: 'Transfer Accuracy',
    metricBadge: 'Westlands & NBO',
    metricValue: '99.9%',
    metricSubtext: '12 Open POs · 3 Active Van Manifests',
    ctaLabel: 'Inspect Core Ledger',
    ctaTo: '/erp',
  },
  {
    id: 'finance-etims',
    slug: 'finance-etims',
    code: '05 · FINANCE, VAT & KRA eTIMS SUITE',
    category: 'Front-of-House & Retail',
    title: 'Real-Time COGS, Tax Signing & Accounting Sync',
    description:
      'Eliminate Friday closeout marathons. Every till payment, batch raw-material drawdown, and supplier GRN posts clean Ksh journals straight into QuickBooks Online or Xero with KRA eTIMS control unit compliance built in.',
    highlights: [
      'Live per-SKU gross margin factoring batch yield and supplier cost shifts',
      'Automated KRA eTIMS CU serial tracking across all retail outlets',
      'Scheduled 15-minute accounting sync to QuickBooks Online & Xero',
    ],
    tags: ['KRA eTIMS', 'Live COGS', 'QuickBooks & Xero'],
    metricLabel: 'Closeout Speed',
    metricBadge: 'Reconciled',
    metricValue: '10 mins',
    metricSubtext: 'Down from 3 hrs daily · Auto-journaled',
    ctaLabel: 'View Tax & Ledger Connectors',
    ctaTo: '/integrations',
    compactGroup: true,
  },
  {
    id: 'auth',
    slug: 'auth',
    code: '06 · SCACE AUTH & GOVERNANCE',
    category: 'People & Compliance',
    title: 'Zero-Trust Access, SSO & Branch Permission Scoping',
    description:
      'Lock down sensitive margins, stock adjustments, and refunds across growing chains with SAML 2.0 single sign-on, TOTP/SMS multi-factor enforcement, role-scoped team invitations, and 4-digit cashier terminal PIN handoffs.',
    highlights: [
      'Granular role policies separating cashiers, QA leads, and finance',
      '4-digit supervisor PIN overrides required for voids, discounts, and closeouts',
      'Immutable user-level audit logs across every web, POS, and Android action',
    ],
    tags: ['SAML 2.0 SSO', 'MFA Enforcement', 'POS Terminal PINs'],
    metricLabel: 'Access Governance',
    metricBadge: 'Zero-Trust',
    metricValue: '100% Scoped',
    metricSubtext: 'Audit-logged across branches',
    ctaLabel: 'Explore Access Portal',
    ctaTo: 'https://auth.scace.io/sign-in',
    compactGroup: true,
  },
];

export const SEED_INDUSTRIES: IndustryProfileItem[] = [
  {
    id: 'ind-bakery',
    slug: 'bakery',
    name: 'Bakeries & Patisseries',
    tagline: 'COMMISSARY TO COUNTER WORKFLOW',
    headline: 'Bake at dawn, transfer hot trays, and reconcile M-Pesa by dusk',
    summary:
      'Built alongside multi-outlet East African bakehouses. Connect central deck ovens, bulk flour and butter recipes, van dispatches to storefronts, and fast morning coffee-and-loaf queues on one Scace ledger.',
    heroMetrics: [
      {value: '98.4%', label: 'Tracked Batch Yield'},
      {value: '3h → 10m', label: 'Daily Till & Stock Close'},
      {value: '0%', label: 'Unexplained Flour Shrinkage'},
    ],
    recommendedModules: [
      'Scace Production (Multi-Level Dough BOMs)',
      'Scace POS (Morning Rush STK Push & Combos)',
      'Core Replenishment (Central Kitchen Transfers)',
      'Workforce Android (05:00 AM Shift Checklists)',
    ],
    painSolutions: [
      {
        challenge:
          'Flour, cultured butter, and levain vanish between bake shifts without clear batch costing.',
        howScaceFits:
          'Starting a master dough work order automatically deducts weighed ingredients from Central Hub stock and logs expected loaf output.',
        impactMetric: '4.2% raw-ingredient margin saved',
      },
      {
        challenge:
          'Storefront kiosks sell trays before dispatch manifests are verified, causing ghost stock.',
        howScaceFits:
          'Two-step van transfers isolate in-transit crates until the outlet lead taps Confirm QC Receipt on their counter POS.',
        impactMetric: '99.9% branch transfer accuracy',
      },
      {
        challenge:
          'Morning commuters queue while cashiers check SMS phones for M-Pesa till confirmations.',
        howScaceFits:
          'Scace POS fires native Daraja STK Push directly to the customer’s handset and prints a KRA eTIMS QR receipt in 1.4 seconds.',
        impactMetric: '1.4s average counter settlement',
      },
    ],
    dailyWorkflow: [
      {
        timeWindow: '04:30 – 06:30',
        stageTitle: 'Commissary Mixing & Deck Oven Release',
        scaceModule: 'Scace Production & Workforce',
        operationalAction:
          'Bakers clock in biometrically on Android, launch Batch #B-409 Country Sourdough, and auto-deduct flour, starter, and salt.',
        outcome: 'Real-time batch cost & moisture QC recorded before dispatch',
      },
      {
        timeWindow: '06:30 – 07:30',
        stageTitle: 'Van Manifest Dispatch & Outlet QC',
        scaceModule: 'Core Scace Platform',
        operationalAction:
          'Central Hub dispatches crates to Westlands and Kilimani outlets; kiosk leads verify pastry counts on POS.',
        outcome: 'Sellable shelf stock unlocked cleanly per storefront',
      },
      {
        timeWindow: '07:30 – 18:00',
        stageTitle: 'High-Speed Counter & Cafe Queueing',
        scaceModule: 'Scace POS + M-Pesa STK',
        operationalAction:
          'Cashiers scan loaves and espresso combos, accept instant M-Pesa or split cash, and hold custom cake deposits.',
        outcome: 'Every sale auto-deducts shelf SKUs & signs eTIMS tax',
      },
      {
        timeWindow: '20:00 – 20:10',
        stageTitle: '10-Minute Drawer & Leftover Closeout',
        scaceModule: 'Finance & PIN Handoff',
        operationalAction:
          'Supervisors enter 4-digit PIN to review settled M-Pesa callbacks, cash counts, and end-of-day markdowns.',
        outcome: 'Clean Ksh journal synced straight to QuickBooks or Xero',
      },
    ],
    testimonialQuote:
      '“Scace cut our end-of-day stock reconciliation from three hours to ten minutes while linking our bakery floor, POS counters, and Android shift rosters.”',
    testimonialAuthor: 'Elena Rostova',
    testimonialRole: 'Head of Operations, Nairobi Bakehouse',
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'NB',
      alt: 'Nairobi Bakehouse counter and oven operations powered by Scace',
    },
    publishedAt: '2026-11-28',
    seo: {
      metaTitle: 'Scace for Bakeries & Patisseries — BOMs, POS & Branch Transfers',
      metaDescription:
        'Connect commissary dough recipes, inter-branch van transfers, M-Pesa STK Push counters, and 5 AM shift rosters for multi-outlet bakeries.',
      focusKeywords: [
        'bakery POS and inventory Kenya',
        'bakery BOM software',
        'commissary stock transfer system',
      ],
      canonicalPath: '/industries/bakery',
    },
  },
  {
    id: 'ind-restaurant',
    slug: 'restaurant',
    name: 'Restaurants, Cafés & Quick Service',
    tagline: 'DINING ROOM TO PREP KITCHEN',
    headline: 'Sync table orders, kitchen prep depletion, and split M-Pesa bills',
    summary:
      'Keep busy kitchens, baristas, and floor servers aligned without double-keying dockets or losing high-cost proteins and espresso beans during dinner rushes.',
    heroMetrics: [
      {value: '1.4s', label: 'M-Pesa Bill Settlement'},
      {value: '100%', label: 'Plate-Level Recipe Costing'},
      {value: '22 min', label: 'Faster Shift Changeovers'},
    ],
    recommendedModules: [
      'Scace POS (Held Tables & Split Cash/M-Pesa)',
      'Scace Production (Kitchen Prep & Sauce Sub-Recipes)',
      'Workforce Android (Server Shift Swaps & Checklists)',
      'Finance & KRA eTIMS Auto-Fiscalization',
    ],
    painSolutions: [
      {
        challenge: 'Portion creep on steaks, cooking oils, and syrups eats food margin silently.',
        howScaceFits:
          'Every plated dish sold on Scace POS maps to an exact kitchen prep recipe, depleting portioned gram weights in real time.',
        impactMetric: 'Real-time theoretical vs. actual food cost',
      },
      {
        challenge: 'Group tables want split M-Pesa and card payments while holding open tabs.',
        howScaceFits:
          'Servers park open table carts, merge or split checks cleanly, and fire STK Push prompts to individual phones at tableside.',
        impactMetric: 'Zero unmatched till receipts at shift change',
      },
      {
        challenge:
          'Server swaps over WhatsApp leave opening checklists unfinished or tills unlocked.',
        howScaceFits:
          'Staff swap shifts inside Workforce Android; once approved, POS terminal PIN access transfers automatically for that shift window.',
        impactMetric: 'Audit-logged waiter accountability',
      },
    ],
    dailyWorkflow: [
      {
        timeWindow: '07:00 – 11:00',
        stageTitle: 'Prep Kitchen Mise-en-Place & Line Check',
        scaceModule: 'Scace Production & Workforce',
        operationalAction:
          'Prep cooks complete cold-room temperature checklists on Android and batch house sauces/marinades into sub-recipe jars.',
        outcome: 'Prepared sauces tracked by batch expiry and cost per portion',
      },
      {
        timeWindow: '11:30 – 15:00',
        stageTitle: 'Lunch Rush Counter & Held Table Tabs',
        scaceModule: 'Scace POS',
        operationalAction:
          'Cashiers and servers juggle takeaway M-Pesa STK Push orders alongside parked dine-in tables without blocking registers.',
        outcome: 'Sub-second ticket flow and clean eTIMS QR tax receipts',
      },
      {
        timeWindow: '16:00 – 17:00',
        stageTitle: 'Mid-Shift Waiter PIN Handoff',
        scaceModule: 'Workforce Android & Auth',
        operationalAction:
          'Afternoon team clocks in via branch geofence; morning cashiers verify cash drop totals with supervisor PIN.',
        outcome: 'Seamless midday handover with zero register downtime',
      },
      {
        timeWindow: '22:30 – 23:00',
        stageTitle: 'Par-Level Restock & Supplier POs',
        scaceModule: 'Core Replenishment',
        operationalAction:
          'Closing manager reviews auto-flagged low-par produce and dairy items and dispatches morning supplier POs in one click.',
        outcome: 'Fresh deliveries queued before tomorrow’s opening shift',
      },
    ],
    testimonialQuote:
      '“Connecting every cafe ticket to live milk, roast, and pastry depletion stopped guesswork on food cost across both of our Nairobi dining rooms.”',
    testimonialAuthor: 'David Ochieng',
    testimonialRole: 'Managing Partner, Kilimani Kitchen & Espresso',
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'KK',
      alt: 'Busy cafe and restaurant counter running Scace POS and kitchen inventory',
    },
    publishedAt: '2026-11-26',
    seo: {
      metaTitle: 'Scace for Restaurants & Cafés — POS, Kitchen Costing & Shifts',
      metaDescription:
        'Unify held table orders, split M-Pesa payments, KRA eTIMS receipts, portion-level kitchen costing, and server shift rosters with Scace.',
      focusKeywords: [
        'restaurant POS M-Pesa',
        'cafe inventory recipe costing',
        'KRA eTIMS restaurant billing',
      ],
      canonicalPath: '/industries/restaurant',
    },
  },
  {
    id: 'ind-retail',
    slug: 'retail',
    name: 'Retail Chains & Mini-Marts',
    tagline: 'CENTRAL WAREHOUSE TO MULTI-TILL OUTLETS',
    headline: 'Keep every aisle stocked and every branch till reconciled in real time',
    summary:
      'Designed for neighborhood mini-marts, specialty grocers, and multi-town retail chains juggling hundreds of fast-moving SKUs, supplier deliveries, and high-frequency M-Pesa baskets.',
    heroMetrics: [
      {value: '1,420+', label: 'SKUs Synced Per Outlet'},
      {value: '99.8%', label: 'M-Pesa Auto-Match Rate'},
      {value: '48 hrs', label: 'New Branch Onboarding'},
    ],
    recommendedModules: [
      'Scace POS (Barcode Scan + Split Tender + Held Baskets)',
      'Core Replenishment (Supplier POs & Van Transfers)',
      'Finance & KRA eTIMS CU Signing',
      'Scace Auth (Cashier Void & Discount Guardrails)',
    ],
    painSolutions: [
      {
        challenge: 'Westlands runs out of fast sellers while Mombasa depot sits overstocked.',
        howScaceFits:
          'Live branch stock balances highlight par-level gaps across locations and generate one-click inter-branch transfer slips.',
        impactMetric: '28% fewer out-of-stock lost baskets',
      },
      {
        challenge: 'Unauthorized cashier voids or ad-hoc discounts quietly drain store profit.',
        howScaceFits:
          'Scace Auth locks price overrides, negative adjustments, and refunds behind supervisor 4-digit PIN approval and audit logs.',
        impactMetric: 'Full till shrinkage accountability',
      },
      {
        challenge: 'Online WhatsApp/Shopify orders oversell items already bought in-store.',
        howScaceFits:
          'Two-way Shopify/WooCommerce inventory sync pulls from the exact same live shelf ledger as physical POS registers.',
        impactMetric: 'Zero double-sold online orders',
      },
    ],
    dailyWorkflow: [
      {
        timeWindow: '07:30 – 08:30',
        stageTitle: 'Supplier GRN & Depot Stock Receiving',
        scaceModule: 'Core Replenishment',
        operationalAction:
          'Store clerks receive supplier cartons against open POs, record damaged units inline, and update weighted-average Ksh cost.',
        outcome: 'Instant margin recalculation across retail aisles',
      },
      {
        timeWindow: '08:30 – 19:30',
        stageTitle: 'Multi-Till Barcode & M-Pesa Checkout',
        scaceModule: 'Scace POS',
        operationalAction:
          'Cashiers scan baskets rapidly, trigger M-Pesa STK Push or Airtel Money, and issue KRA eTIMS compliant receipts.',
        outcome: 'Fast queue turnover across peak commuter hours',
      },
      {
        timeWindow: '14:00 – 15:00',
        stageTitle: 'Inter-Branch Stock Balancing',
        scaceModule: 'Core Scace Platform',
        operationalAction:
          'Ops manager spots Westlands restock alerts and dispatches replenishment cartons from Industrial Area Hub.',
        outcome: 'Balanced shelf availability before evening peak',
      },
      {
        timeWindow: '21:00 – 21:15',
        stageTitle: 'Consolidated Chain Closeout',
        scaceModule: 'Finance & Accounting Sync',
        operationalAction:
          'Finance reviews branch-by-branch cash, M-Pesa, and card settlements posted cleanly to QuickBooks.',
        outcome: 'Multi-branch P&L ready every morning',
      },
    ],
    testimonialQuote:
      '“We finally stopped discovering missing cartons weeks after stocktake. Every branch transfer and till shilling lines up every evening.”',
    testimonialAuthor: 'Amina Wanjiku',
    testimonialRole: 'Operations Lead, Savannah Mart',
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'SM',
      alt: 'Multi-branch retail store operations powered by Scace',
    },
    publishedAt: '2026-11-22',
    seo: {
      metaTitle: 'Scace for Retail Chains & Mini-Marts — Multi-Branch POS & Stock',
      metaDescription:
        'Unify barcode POS tills, M-Pesa Daraja payments, KRA eTIMS tax compliance, and inter-branch stock transfers across every retail outlet.',
      focusKeywords: [
        'retail POS software Kenya',
        'multi-branch supermarket inventory',
        'M-Pesa supermarket till integration',
      ],
      canonicalPath: '/industries/retail',
    },
  },
  {
    id: 'ind-manufacturing',
    slug: 'manufacturing',
    name: 'Food Processing & Manufacturing',
    tagline: 'RAW BULK TO PACKAGED WHOLESALE',
    headline: 'Control multi-stage production runs, batch QC, and depot fulfillment',
    summary:
      'Built for coffee roasters, beverage bottlers, spice packers, and light manufacturers turning bulk raw commodities into barcoded wholesale and retail cases.',
    heroMetrics: [
      {value: '100%', label: 'Lot & Batch Traceability'},
      {value: '99.1%', label: 'Average Line Yield'},
      {value: 'Real-Time', label: 'WIP & Raw Ledger Sync'},
    ],
    recommendedModules: [
      'Scace Production (Multi-Stage BOMs & Yield QC)',
      'Core Replenishment (Bulk Raw POs & Warehouse Dispatch)',
      'Workforce Android (Line Operator Task Logs)',
      'REST API & Webhooks (Distributor & ERP Hooks)',
    ],
    painSolutions: [
      {
        challenge:
          'Packaging materials, seals, and raw commodities get missed in finished-unit costing.',
        howScaceFits:
          'Include raw inputs, bottles, labels, and cartons inside one BOM so every completed case reflects true landed unit COGS.',
        impactMetric: 'Exact wholesale margin visibility per SKU',
      },
      {
        challenge: 'Failed quality batches risk slipping into regional depot vans.',
        howScaceFits:
          'Work orders remain in QC Pending until lab or line supervisors record pass metrics inside Scace Production.',
        impactMetric: 'Zero uninspected stock released to depots',
      },
      {
        challenge:
          'Floor supervisors juggle clipboards across roasting, steeping, and packing stations.',
        howScaceFits:
          'Operators see ordered work queues per line and record step completions cleanly from tablets or Workforce Android.',
        impactMetric: 'Live WIP visibility across every plant station',
      },
    ],
    dailyWorkflow: [
      {
        timeWindow: '06:00 – 08:00',
        stageTitle: 'Raw Commodity Staging & Work Order Start',
        scaceModule: 'Scace Production',
        operationalAction:
          'Plant lead assigns Batch #B-411 to Line C; bulk roasted beans and packaging reserves automatically.',
        outcome: 'Exact raw-material consumption logged at batch start',
      },
      {
        timeWindow: '08:00 – 13:00',
        stageTitle: 'Station Processing & Line Yield Tracking',
        scaceModule: 'Scace Production & Workforce',
        operationalAction:
          'Operators execute processing checklists on Android and record actual output vs. target units.',
        outcome: 'Immediate visibility into station efficiency or drift',
      },
      {
        timeWindow: '13:00 – 14:30',
        stageTitle: 'QA Hold & Supervisor Sign-Off',
        scaceModule: 'Scace Production QC',
        operationalAction:
          'QA lead logs moisture, seal, and weight tests before releasing finished cartons into Mombasa and Nairobi depot stock.',
        outcome: 'Traceable batch codes attached to outgoing transfers',
      },
      {
        timeWindow: '15:00 – 17:30',
        stageTitle: 'Wholesale Dispatch & eTIMS Invoicing',
        scaceModule: 'Core Scace + Finance',
        operationalAction:
          'Dispatch vans load released cases for wholesale distributors with KRA eTIMS invoices and webhook notifications.',
        outcome: 'End-to-end plant-to-customer audit trail',
      },
    ],
    testimonialQuote:
      '“Having roasting, packaging BOMs, QC approvals, and Mombasa depot dispatches inside one Scace workspace eliminated our weekly Excel reconciliation.”',
    testimonialAuthor: 'Samuel Kamau',
    testimonialRole: 'Plant Operations Manager, Rift Valley Roasters',
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'RV',
      alt: 'Manufacturing batch production and quality control powered by Scace',
    },
    publishedAt: '2026-11-20',
    seo: {
      metaTitle: 'Scace for Food Processing & Manufacturing — BOMs & Batch QC',
      metaDescription:
        'Standardize bulk raw-material recipes, track processing line yields, enforce batch QC sign-offs, and dispatch wholesale depots in Scace.',
      focusKeywords: [
        'manufacturing BOM software Kenya',
        'batch quality control ERP',
        'food processing inventory management',
      ],
      canonicalPath: '/industries/manufacturing',
    },
  },
];

export const SEED_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'mpesa',
    name: 'M-Pesa Daraja STK',
    category: 'Native',
    badgeLabel: 'Native',
    isNativeBadge: true,
    description:
      'Instant till and paybill STK push prompts from Scace POS with automated receipt matching.',
    syncCadence: 'Sync: Real-time callback',
    iconKey: 'payments',
  },
  {
    id: 'etims',
    name: 'KRA eTIMS',
    category: 'Native',
    badgeLabel: 'Native',
    isNativeBadge: true,
    description:
      'Automated fiscal invoice signing, CU serial tracking, and QR code printing on every POS and ERP order.',
    syncCadence: 'Sync: Per transaction',
    iconKey: 'receipt',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    category: 'Messaging',
    badgeLabel: 'Messaging',
    description:
      'Deliver digital customer receipts, supplier purchase orders, and shift swap reminders via WhatsApp.',
    syncCadence: 'Sync: Instant dispatch',
    iconKey: 'chat',
  },
  {
    id: 'quickbooks',
    name: 'QuickBooks Online',
    category: 'Accounting',
    badgeLabel: 'Accounting',
    description:
      'Reconcile daily POS settlement batches, supplier bills, and inventory valuations automatically.',
    syncCadence: 'Sync: Every 15 mins',
    iconKey: 'bank',
  },
  {
    id: 'xero',
    name: 'Xero Accounting',
    category: 'Accounting',
    badgeLabel: 'Accounting',
    description:
      'Export multi-branch COGS, VAT summaries, and payroll-ready shift hours straight to Xero.',
    syncCadence: 'Sync: Scheduled / Live',
    iconKey: 'calculator',
  },
  {
    id: 'shopify',
    name: 'Shopify & WooCommerce',
    category: 'Commerce',
    badgeLabel: 'Commerce',
    description:
      'Two-way stock level and online order sync directly into Scace core fulfillment queues.',
    syncCadence: 'Sync: Two-way · 60s',
    iconKey: 'shopping',
  },
  {
    id: 'airtel',
    name: 'Airtel Money',
    category: 'Payments',
    badgeLabel: 'Payments',
    description:
      'Accept Airtel Money collections alongside M-Pesa and cash on any Scace POS terminal.',
    syncCadence: 'Sync: Real-time callback',
    iconKey: 'smartphone',
  },
  {
    id: 'slack',
    name: 'Slack Operations Alerts',
    category: 'Messaging',
    badgeLabel: 'Messaging',
    description:
      'Route batch yield alerts, low-stock warnings, and daily branch closeouts to team channels.',
    syncCadence: 'Sync: Event-driven',
    iconKey: 'forum',
  },
  {
    id: 'webhooks',
    name: 'REST API & Webhooks',
    category: 'Developer',
    badgeLabel: 'Developer',
    description:
      'Subscribe to stock, batch yield, and order events with HMAC-signed webhook payloads.',
    syncCadence: 'Sync: OpenAPI 3.1',
    iconKey: 'webhook',
  },
];

export const HOME_INTEGRATION_TILES = [
  {name: 'M-Pesa', iconKey: 'payments' as const, greenIcon: true},
  {name: 'eTIMS', iconKey: 'receipt' as const, greenIcon: false},
  {name: 'WhatsApp', iconKey: 'chat' as const, greenIcon: true},
  {name: 'QuickBooks', iconKey: 'bank' as const, greenIcon: false},
  {name: 'Shopify', iconKey: 'shopping' as const, greenIcon: false},
  {name: 'Slack', iconKey: 'forum' as const, greenIcon: false},
  {name: 'Xero', iconKey: 'calculator' as const, greenIcon: false},
  {name: 'Visa / Card', iconKey: 'creditCard' as const, greenIcon: false},
  {name: 'WooCommerce', iconKey: 'store' as const, greenIcon: false},
  {name: 'SendGrid', iconKey: 'mail' as const, greenIcon: false},
  {name: 'Webhooks', iconKey: 'webhook' as const, greenIcon: false},
  {name: 'REST API', iconKey: 'code' as const, greenIcon: false},
];

export const SEED_PRICING_TIERS: PricingTierItem[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyPriceKsh: 6500,
    description: 'For single-location retail shops and bakeries launching Scace POS and inventory.',
    features: [
      'Up to 5 team members',
      '1 branch & 2 POS terminals',
      'M-Pesa STK Push & Workforce App',
    ],
    ctaLabel: 'Start Starter Trial',
    ctaTo: 'https://auth.scace.io/sign-up',
  },
  {
    id: 'growth',
    name: 'Growth',
    monthlyPriceKsh: 18500,
    description:
      'For multi-branch operations uniting Core Ledger, POS, Production BOMs, and Android.',
    features: [
      'Up to 25 team members',
      '5 branches & 10 POS terminals',
      'Scace Production BOMs & QC',
      'KRA eTIMS & QuickBooks sync',
    ],
    ctaLabel: 'Start Growth Trial',
    ctaTo: 'https://auth.scace.io/sign-up',
    featured: true,
    badgeText: 'Most Popular',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPriceKsh: 45000,
    description: 'For regional manufacturers and retail chains with custom integrations and SSO.',
    features: [
      'Unlimited users, branches & POS',
      'SAML SSO & Scace Auth MFA',
      'Webhooks, REST API & 99.95% SLA',
    ],
    ctaLabel: 'Contact Sales',
    ctaTo: '/demo',
  },
];

export const SEED_COMPARISON_ROWS: ComparisonRowItem[] = [
  {
    id: 'row-erp',
    capability: 'Core Scace Platform · Multi-Branch Transfers & POs',
    starter: '1 Branch',
    growth: 'Up to 5 Branches',
    enterprise: 'Unlimited',
  },
  {
    id: 'row-pos',
    capability: 'Scace POS · M-Pesa STK & KRA eTIMS',
    starter: '2 Terminals',
    growth: '10 Terminals',
    enterprise: 'Unlimited',
  },
  {
    id: 'row-prod',
    capability: 'Scace Production · Recipes, BOMs & Yield QC',
    starter: '—',
    growth: 'Included',
    enterprise: 'Included + Custom API',
  },
  {
    id: 'row-workforce',
    capability: 'Workforce Android & Scace Auth MFA',
    starter: 'Up to 5 Staff',
    growth: 'Up to 25 Staff',
    enterprise: 'Unlimited + SAML SSO',
  },
];

export const SEED_SUITE_DATA: SuiteOperationalData = {
  branches: [
    {
      id: 'nbo-central',
      name: 'Central Hub · Nairobi',
      city: 'Nairobi, Industrial Area',
      valuationKsh: 6450000,
      activeSkus: 680,
      openPOs: 5,
      status: 'Nominal',
    },
    {
      id: 'nbo-westlands',
      name: 'Westlands Retail',
      city: 'Nairobi, Westlands',
      valuationKsh: 3120500,
      activeSkus: 340,
      openPOs: 3,
      status: 'Restock Due',
    },
    {
      id: 'mba-depot',
      name: 'Mombasa Depot',
      city: 'Mombasa, Nyali',
      valuationKsh: 3480000,
      activeSkus: 245,
      openPOs: 2,
      status: 'Nominal',
    },
    {
      id: 'ksm-hub',
      name: 'Kisumu Hub',
      city: 'Kisumu, Milimani',
      valuationKsh: 1770000,
      activeSkus: 155,
      openPOs: 2,
      status: 'Nominal',
    },
  ],
  transfers: [
    {
      id: 'tr-101',
      reference: 'TRF-2026-418',
      fromBranch: 'Central Hub · Nairobi',
      toBranch: 'Westlands Retail',
      skuSummary: 'Artisan Flour 50kg (x18), Butter Unsalted 25kg (x6)',
      quantity: 24,
      valueKsh: 194500,
      status: 'Pending Receipt',
    },
    {
      id: 'tr-102',
      reference: 'TRF-2026-417',
      fromBranch: 'Central Hub · Nairobi',
      toBranch: 'Mombasa Depot',
      skuSummary: 'Cold-Brew Concentrate 5L (x40)',
      quantity: 40,
      valueKsh: 128000,
      status: 'Approved',
    },
    {
      id: 'tr-103',
      reference: 'TRF-2026-416',
      fromBranch: 'Mombasa Depot',
      toBranch: 'Kisumu Hub',
      skuSummary: 'Kraft Bakery Boxes 500pk (x12)',
      quantity: 12,
      valueKsh: 54000,
      status: 'Pending Receipt',
    },
  ],
  posCatalog: [
    {
      id: 'sku-01',
      sku: 'BK-SRD-01',
      name: 'Country Sourdough Loaf (800g)',
      category: 'Bakery',
      priceKsh: 600,
      stockQty: 42,
    },
    {
      id: 'sku-02',
      sku: 'BK-CRS-02',
      name: 'All-Butter Croissant (Box of 4)',
      category: 'Bakery',
      priceKsh: 1350,
      stockQty: 18,
    },
    {
      id: 'sku-03',
      sku: 'BV-CLD-03',
      name: 'Nairobi Blend Cold Brew (500ml)',
      category: 'Beverages',
      priceKsh: 450,
      stockQty: 64,
    },
    {
      id: 'sku-04',
      sku: 'BV-CHS-04',
      name: 'Spiced Masala Chai Concentrate (1L)',
      category: 'Beverages',
      priceKsh: 780,
      stockQty: 29,
    },
    {
      id: 'sku-05',
      sku: 'GR-FLR-05',
      name: 'Stoneground Wholemeal Flour (2kg)',
      category: 'Groceries',
      priceKsh: 380,
      stockQty: 95,
    },
    {
      id: 'sku-06',
      sku: 'PK-KFT-06',
      name: 'Compostable Kraft Carry Bag (10pk)',
      category: 'Packaging',
      priceKsh: 220,
      stockQty: 150,
    },
  ],
  productionBatches: [
    {
      id: 'batch-409',
      batchCode: 'Batch #B-409',
      recipeName: 'Country Sourdough Master Dough',
      lineName: 'Line B · Deck Oven 2',
      targetUnits: 240,
      yieldPercent: 98.4,
      status: 'Passed',
      ingredients: [
        {name: 'High-Protein Baker Flour', qtyRequired: '96.0 kg', deducted: true},
        {name: 'Filtered Water (24°C)', qtyRequired: '72.0 L', deducted: true},
        {name: 'Levain Starter Culture', qtyRequired: '19.2 kg', deducted: true},
        {name: 'Fine Sea Salt', qtyRequired: '2.1 kg', deducted: true},
      ],
    },
    {
      id: 'batch-410',
      batchCode: 'Batch #B-410',
      recipeName: 'Laminated Butter Croissant Sheet',
      lineName: 'Line A · Sheeter Station',
      targetUnits: 360,
      yieldPercent: 96.8,
      status: 'QC Pending',
      ingredients: [
        {name: 'T45 Pastry Flour', qtyRequired: '45.0 kg', deducted: true},
        {name: 'Cultured Laminating Butter', qtyRequired: '22.5 kg', deducted: true},
        {name: 'Fresh Whole Milk', qtyRequired: '18.0 L', deducted: true},
      ],
    },
    {
      id: 'batch-411',
      batchCode: 'Batch #B-411',
      recipeName: 'Nairobi Cold Brew Extraction',
      lineName: 'Line C · Steeping Tank 1',
      targetUnits: 180,
      yieldPercent: 99.1,
      status: 'In Progress',
      ingredients: [
        {name: 'Nyeri AA Washed Roast (Coarse)', qtyRequired: '16.5 kg', deducted: false},
        {name: 'Triple-Filtered Cold Water', qtyRequired: '110.0 L', deducted: false},
      ],
    },
  ],
  shifts: [
    {
      id: 'sh-1',
      staffName: 'Elena Rostova',
      role: 'Line B QA Lead',
      branch: 'Central Hub · Nairobi',
      shiftWindow: '06:00 – 14:00',
      clockedIn: true,
      tasksCompleted: 7,
      totalTasks: 8,
    },
    {
      id: 'sh-2',
      staffName: 'Marcus Vance',
      role: 'Branch Supervisor',
      branch: 'Westlands Retail',
      shiftWindow: '07:30 – 16:30',
      clockedIn: true,
      tasksCompleted: 5,
      totalTasks: 6,
    },
    {
      id: 'sh-3',
      staffName: 'Amina Wanjiku',
      role: 'Senior POS Cashier',
      branch: 'Westlands Retail',
      shiftWindow: '08:00 – 17:00',
      clockedIn: true,
      tasksCompleted: 4,
      totalTasks: 5,
      swapRequested: true,
    },
    {
      id: 'sh-4',
      staffName: 'Samuel Kamau',
      role: 'Warehouse Dispatch',
      branch: 'Central Hub · Nairobi',
      shiftWindow: '09:00 – 18:00',
      clockedIn: false,
      tasksCompleted: 2,
      totalTasks: 6,
    },
  ],
};

export const SEED_BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'blog-mpesa-etims-reconciliation',
    slug: 'eliminating-end-of-day-mpesa-etims-reconciliation-gaps',
    title: 'How High-Volume Retail Counters Eliminate End-of-Day M-Pesa & eTIMS Gaps',
    excerpt:
      'When till callbacks and fiscal control units live in separate apps, cashiers spend hours matching receipts. Here is how Scace unifies STK Push settlement with KRA eTIMS signing in 1.4 seconds.',
    category: 'POS & M-Pesa',
    publishedAt: '2026-11-24',
    readTime: '6 min read',
    featured: true,
    authorName: 'Elena Rostova',
    authorRole: 'Head of Operations, Nairobi Bakehouse',
    authorMedia: {
      fallbackKey: 'elenaAvatar',
      fallbackInitials: 'ER',
      alt: 'Elena Rostova, Head of Operations',
    },
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'SC',
      alt: 'Sunlit Nairobi bakery counter processing M-Pesa and KRA eTIMS receipts on Scace POS',
    },
    keyTakeaways: [
      'Bind every Daraja STK callback ID directly to the active POS invoice before drawer closeout.',
      'Trigger KRA eTIMS CU signing synchronously at settlement rather than in overnight batch scripts.',
      'Enforce 4-digit supervisor PIN handoffs whenever a shift closes with an unmatched variance.',
    ],
    sections: [
      {
        heading: 'Why disconnected payment terminals slow down peak hours',
        paragraphs: [
          'Across Nairobi and Mombasa retail counters, most checkout delays happen after the customer taps their M-Pesa PIN. Cashiers wait for SMS confirmations on a shared branch phone, copy transaction codes into a legacy POS, and then re-key totals into a standalone tax gadget.',
          'During Friday evening rushes, a single missed callback creates a cascading queue and forces branch managers to audit dozens of paper slips after closing.',
        ],
      },
      {
        heading: 'Event-driven settlement in Scace POS',
        paragraphs: [
          'Scace POS links the M-Pesa Daraja webhook directly to the open cart ticket. The moment Safaricom confirms settlement, the receipt is marked paid, stock quantities decrement across the central ledger, and the KRA eTIMS fiscal signature returns with a printable QR code.',
          'Nairobi Bakehouse reduced daily closeout reconciliation from three hours to under ten minutes across four outlets without adding extra counter hardware.',
        ],
      },
    ],
    seoTitle: 'Eliminating M-Pesa & KRA eTIMS Reconciliation Gaps — Scace Blog',
    seoDescription:
      'Learn how East African retail chains reconcile M-Pesa STK Push payments and KRA eTIMS fiscal invoices automatically at checkout.',
  },
  {
    id: 'blog-multi-branch-stock-transfers',
    slug: 'zero-variance-inter-branch-stock-transfers-nairobi-mombasa',
    title: 'Designing Zero-Variance Inter-Branch Transfers Between Central Depots and Outlets',
    excerpt:
      'Moving flour, cold-brew concentrates, and packaging between regional hubs fails when spreadsheets lag behind physical vans. Learn how two-step dispatch and QC receiving lock in stock accuracy.',
    category: 'Inventory & ERP',
    publishedAt: '2026-11-18',
    readTime: '5 min read',
    authorName: 'Marcus Vance',
    authorRole: 'Solutions Lead, East Africa',
    authorMedia: {
      fallbackKey: 'marcusAvatar',
      fallbackInitials: 'MV',
      alt: 'Marcus Vance, Solutions Lead',
    },
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'SC',
      alt: 'Scace multi-branch stock transfer operations across Nairobi and Mombasa',
    },
    keyTakeaways: [
      'Separate in-transit inventory from sellable shelf stock until the destination branch confirms QC.',
      'Log damaged or short-shipped cartons inline without blocking valid SKUs from hitting the POS.',
      'Keep Ksh weighted-average valuation synchronized across Industrial Area, Westlands, and coastal depots.',
    ],
    sections: [
      {
        heading: 'The hidden cost of ghost stock in transit',
        paragraphs: [
          'When a central warehouse deducts 40 crates of cold-brew concentrate at 6:00 AM, the destination outlet often cannot sell them—or worse, receives all 40 on paper even when two arrived damaged.',
          'Scace ERP models transfers as explicit two-stage state transitions: Dispatch Reserve and Destination QC Sign-Off.',
        ],
      },
      {
        heading: 'Fast branch receiving from any counter tablet',
        paragraphs: [
          'Branch supervisors open the pending manifest on Scace POS or Scace ERP, tap Confirm Receipt, and flag any quantity discrepancy in real time. Finance sees clean Ksh ledger postings without waiting for end-of-month stocktakes.',
        ],
      },
    ],
    seoTitle: 'Zero-Variance Inter-Branch Stock Transfers — Scace Blog',
    seoDescription:
      'How Scace ERP enforces two-step dispatch and branch QC receiving to eliminate inter-branch stock shrinkage.',
  },
  {
    id: 'blog-recipe-bom-yield-control',
    slug: 'automating-bakery-raw-material-deduction-with-multi-level-boms',
    title: 'Automating Bakery & Commissary Raw-Material Deduction with Multi-Level BOMs',
    excerpt:
      'Manual flour and butter tallies mask shrinkage until month-end margins collapse. See how Scace Production ties deck-oven work orders to automatic ingredient drawdowns.',
    category: 'Production',
    publishedAt: '2026-11-09',
    readTime: '7 min read',
    authorName: 'Elena Rostova',
    authorRole: 'Head of Operations, Nairobi Bakehouse',
    authorMedia: {
      fallbackKey: 'elenaAvatar',
      fallbackInitials: 'ER',
      alt: 'Elena Rostova, Head of Operations',
    },
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'SC',
      alt: 'Artisan bakery production floor connected to Scace Scace Production BOM ledger',
    },
    keyTakeaways: [
      'Split master dough mixes from finished retail SKUs using nested sub-assembly BOMs.',
      'Deduct high-protein flour, cultured butter, and starter cultures automatically at batch release.',
      'Track moisture and weight yield percentages per oven line to catch equipment drift early.',
    ],
    sections: [
      {
        heading: 'Linking commissary batches directly to retail shelf stock',
        paragraphs: [
          'A single master sourdough batch feeds multiple loaf weights across four storefronts. Tracking those conversions manually in notebooks breaks down as soon as recipe quantities scale.',
          'In Scace Production, operators start Batch #B-409 on Line B, verify ingredient drawdowns, and log the final yield percentage before finished loaves become available to POS counters.',
        ],
      },
      {
        heading: 'Catching yield drift before margins erode',
        paragraphs: [
          'When Line A lamination yield dips from 98% to 94%, managers spot the variance the same morning instead of discovering missing butter stock during quarterly audits.',
        ],
      },
    ],
    seoTitle: 'Bakery Raw-Material Deduction with Multi-Level BOMs — Scace Blog',
    seoDescription:
      'Automate commissary ingredient drawdowns and batch quality control yield tracking with Scace Production.',
  },
  {
    id: 'blog-workforce-android-shift-handoffs',
    slug: 'mobile-first-shift-handoffs-and-biometric-clock-ins-on-android',
    title: 'Mobile-First Shift Handoffs & Biometric Clock-Ins for Distributed Store Teams',
    excerpt:
      'Paper attendance sheets and WhatsApp shift swaps break down at 10+ staff per branch. Discover how Scace Workforce Android keeps schedules, tasks, and cashiers synchronized.',
    category: 'Workforce',
    publishedAt: '2026-10-28',
    readTime: '4 min read',
    authorName: 'Amina Wanjiku',
    authorRole: 'Operations Lead, Savannah Mart',
    authorMedia: {
      fallbackKey: 'aminaAvatar',
      fallbackInitials: 'AW',
      alt: 'Amina Wanjiku, Operations Lead',
    },
    coverMedia: {
      fallbackKey: 'scaceShowcase',
      fallbackInitials: 'SC',
      alt: 'Retail floor team coordinating shifts and checklists on Scace Workforce Android',
    },
    keyTakeaways: [
      'Bind biometric Android clock-ins to branch geofences so payroll exports reflect true floor hours.',
      'Give cashiers guided opening and closing task checklists directly alongside shift rosters.',
      'Let supervisors approve peer shift swaps in one tap with instant POS PIN permission updates.',
    ],
    sections: [
      {
        heading: 'Ending last-minute WhatsApp roster confusion',
        paragraphs: [
          'When an afternoon cashier swaps shifts over chat, managers often forget to update till permissions or opening checklists. The result is stalled counter handoffs and manual payroll fixes.',
          'Scace Workforce Android puts live schedules, peer swap requests, and supervisor approvals inside one unified workspace tied directly to Scace Auth.',
        ],
      },
      {
        heading: 'Checklist accountability without micromanagement',
        paragraphs: [
          'Every shift surfaces clear floor milestones—temperature logs, eTIMS printer checks, and shelf restocks—so branch leads see live readiness across Nairobi, Kampala, and Kigali.',
        ],
      },
    ],
    seoTitle: 'Mobile-First Shift Handoffs & Biometric Clock-Ins — Scace Blog',
    seoDescription:
      'Coordinate store rosters, guided floor checklists, and supervisor shift swap approvals with Scace Workforce Android.',
  },
];

/* -------------------------------------------------------------------------- */
/*  New Page Singleton Seeds (verbatim match with current JSX copy)           */
/* -------------------------------------------------------------------------- */

export const SEED_SOLUTIONS_PAGE: SolutionsPageData = {
  heroEyebrow: 'SCACE MODULAR ARCHITECTURE',
  heroHeadlinePrefix: 'One core operations platform,',
  heroHeadlineAccent: 'six specialized',
  heroHeadlineSuffix: 'workflows',
  heroDescription:
    'Unlike legacy software where stock, POS, and production require fragile ERP connectors, Scace IS your central operations ledger. Turn on the exact front-of-house, manufacturing, tax, and workforce options your branches need—everything writes to the same real-time data model.',
  primaryCtaLabel: 'Schedule Live Walkthrough',
  primaryCtaTo: '/demo',
  secondaryCtaLabel: 'Browse Industry Playbooks',
  secondaryCtaTo: '/industries',
  foundationEyebrow: 'BUILT-IN FOUNDATION',
  foundationHeadline: 'Core Scace Operations Ledger',
  foundationDescription:
    'Not a paid add-on or external ERP integration—every Scace workspace ships with multi-branch inventory, supplier POs, and live Ksh accounting at its core.',
  foundationCtaLabel: 'Open Core Ledger Workspace',
  foundationCtaTo: '/erp',
  foundationMetrics: [
    {value: '< 250ms', label: 'Sync Latency'},
    {value: 'Unlimited', label: 'Branches Synced'},
  ],
  builtInPillars: [
    {
      id: 'sol-transfers',
      title: 'Multi-Branch Stock Transfers',
      description:
        'Two-step dispatch reserve and destination QC sign-off across warehouses and stores.',
    },
    {
      id: 'sol-ledger',
      title: 'Ksh Weighted-Average Ledger',
      description:
        'Live stock valuation, margin tracking, and automated COGS posting on every movement.',
    },
    {
      id: 'sol-payables',
      title: 'Supplier Payables & GRNs',
      description:
        'Match supplier invoices cleanly against received quantities and short-shipment logs.',
    },
    {
      id: 'sol-registry',
      title: 'POS & Printer Fleet Registry',
      description:
        'Enroll branch Android terminals, receipt printers, and eTIMS control units centrally.',
    },
  ],
  catalogEyebrow: 'CONFIGURABLE SCACE OPTIONS',
  catalogHeadline: 'Activate only the modules your operation needs',
  industriesEyebrow: 'TAILORED INDUSTRY FIT',
  industriesHeadline: 'See how Scace runs inside your exact industry',
  industriesDescription: 'Compare workflows across bakeries, restaurants, retail, and factories.',
  industriesCtaLabel: 'Compare all 4 verticals',
  industriesCtaTo: '/industries',
  fieldOpsEyebrow: 'IN THE FIELD · EAST AFRICA',
  fieldOpsHeadline: 'Built for real counters, ovens, kitchens, and depots',
  fieldOpsDescription:
    'Whether running morning sourdough bakes, evening restaurant service, or multi-till retail queues in Westlands, Scace keeps stock counts, fiscal receipts, and shift handoffs aligned automatically.',
  fieldOpsPrimaryCtaLabel: 'Book a Storefront Walkthrough',
  fieldOpsPrimaryCtaTo: '/demo',
  fieldOpsSecondaryCtaLabel: 'Start 14-Day Free Trial',
  fieldOpsSecondaryCtaTo: 'https://auth.scace.io/sign-up',
  fieldOpsMedia: SEED_HOME_PAGE.showcaseMedia,
  seo: SEED_PAGE_SEO['/solutions'],
};

export const SEED_INDUSTRIES_PAGE: IndustriesPageData = {
  heroEyebrow: 'SCACE INDUSTRY PLAYBOOKS',
  heroHeadlinePrefix: 'Built for how your',
  heroHeadlineAccent: 'floor',
  heroHeadlineSuffix: 'actually runs',
  heroDescription:
    'See how Scace adapts multi-branch stock control, M-Pesa checkout, recipe BOMs, and Android shifts for bakeries, restaurants, retail chains, and food processors.',
  cardCtaLabel: 'See how Scace fits',
  emptyStateMessage: 'No industry playbooks matched your search.',
  detailBackLabel: 'All Industry Playbooks',
  detailNotFoundTitle: 'Industry playbook not found',
  detailNotFoundDescription:
    'Browse all supported industry blueprints or book a tailored walkthrough for your exact operation.',
  detailPrimaryCtaLabel: 'Start 14-Day Free Trial',
  detailPrimaryCtaTo: 'https://auth.scace.io/sign-up',
  detailSecondaryCtaLabel: 'Book Live Demo',
  detailSecondaryCtaTo: '/demo',
  detailAllSolutionsLabel: 'Explore All 6 Options',
  detailPricingLabel: 'View Ksh Plans',
  seo: SEED_PAGE_SEO['/industries'],
};

export const SEED_INTEGRATIONS_PAGE: IntegrationsPageData = {
  heroEyebrow: 'INTEGRATIONS',
  heroHeadlinePrefix: 'Connect Scace to the tools your team',
  heroHeadlineAccent: 'already',
  heroHeadlineSuffix: 'relies on',
  heroDescription:
    'Native connectors for East African payments, tax compliance, accounting ledgers, e-commerce storefronts, and team messaging.',
  searchPlaceholder: 'Search connectors...',
  emptyStateMessage: 'No connectors matched your search.',
  resetButtonLabel: 'Reset filters',
  webhookSlaNote: '99.95% Webhook Delivery',
  seo: SEED_PAGE_SEO['/integrations'],
};

export const SEED_PRICING_PAGE: PricingPageData = {
  heroEyebrow: 'PRICING IN KSH',
  heroHeadlinePrefix: 'Transparent plans that',
  heroHeadlineAccent: 'scale',
  heroHeadlineSuffix: 'with your branches',
  heroDescription:
    'Every plan includes a 14-day full-suite trial with M-Pesa STK Push, Workforce Android, and Scace Auth MFA included.',
  monthlyLabel: 'Monthly Billing',
  annualLabel: 'Annual (Save 20%)',
  comparisonTitle: 'Suite Capability Comparison',
  comparisonSubtitle: 'Annual billing saves 20%',
  capabilityColumnLabel: 'Capability',
  starterColumnLabel: 'Starter',
  growthColumnLabel: 'Growth',
  enterpriseColumnLabel: 'Enterprise',
  seo: SEED_PAGE_SEO['/pricing'],
};

export const SEED_ERP_PAGE: ErpPageData = {
  eyebrow: 'Core Operations Ledger',
  headline: 'Multi-Branch Stock & Inter-Branch Transfers',
  description:
    'Included in every Scace workspace: monitor branch valuation in Ksh, approve stock dispatches, and track open supplier purchase orders.',
  openPosCtaLabel: 'Open POS Counter →',
  openPosCtaTo: '/pos',
  branchesHeading: 'Branch Inventory Valuation',
  transfersHeading: 'Active Stock Transfers',
  seo: SEED_PAGE_SEO['/erp'],
};

export const SEED_POS_PAGE: PosPageData = {
  heroEyebrow: 'Scace POS · M-Pesa Daraja & KRA eTIMS',
  heroHeadlinePrefix: 'End three-hour till audits with',
  heroHeadlineAccent: '1.4-second',
  heroHeadlineSuffix: 'M-Pesa checkout',
  heroDescription:
    'Built for high-volume East African retail counters. Trigger automated M-Pesa STK Push requests, issue KRA eTIMS QR receipts synchronously, hold customer queues, and deduct multi-branch ERP inventory in real time.',
  primaryCtaLabel: 'Start 14-Day POS Trial',
  primaryCtaTo: 'https://auth.scace.io/sign-up',
  secondaryCtaLabel: 'Try Live Counter Below',
  secondaryCtaTo: '#pos-sandbox',
  trustItems: ['Works on Android tablets & counter touchscreens'],
  benchmarkLabel: 'Verified Retail Benchmarks · Nairobi Bakehouse',
  benchmarkHeadline: '4 Outlets · Westlands & CBD',
  benchmarkSubtext: '1.4s STK · 99.8% Matched Tills · 10 min Closeout',
  sandboxEyebrow: '01. Interactive Counter Sandbox',
  sandboxHeadline: 'Counter Checkout & M-Pesa STK Push',
  sandboxDescription:
    'Add bakery or retail SKUs below, test holding a customer cart, switch between M-Pesa STK, Cash change calculation, or Card, and watch KRA eTIMS sign the receipt.',
  capabilitiesEyebrow: '02. Counter Advantage',
  capabilitiesHeadline: 'Built to speed up queues while locking down till variance',
  capabilities: [
    {
      id: 'pos-cap-1',
      code: '01',
      title: 'Zero Manual Till Code Matching',
      description:
        'Every M-Pesa Daraja STK Push callback binds directly to the active counter ticket, eliminating shared branch phones and handwritten confirmation logs.',
      metricValue: '1.4s Avg STK Confirmation',
    },
    {
      id: 'pos-cap-2',
      code: '02',
      title: 'Inline KRA eTIMS Fiscal Signing',
      description:
        'Generate Control Unit (CU) signatures and scannable tax QR codes automatically at settlement—never re-key totals into separate fiscal gadgets.',
      metricValue: '100% Real-Time Compliance',
    },
    {
      id: 'pos-cap-3',
      code: '03',
      title: 'Offline Resilience & Supervisor PINs',
      description:
        'Keep queues moving during fiber drops with queued local sales and require 4-digit supervisor PIN verification on voided lines or shift closeouts.',
      metricValue: 'Zero End-of-Day Variance',
    },
  ],
  downloadsEyebrow: 'INSTALL ON YOUR COUNTER · GITHUB RELEASES',
  downloadsHeadline: 'Download Scace POS Desktop & Android Terminal Apps',
  downloadsDescription: 'All Releases & Android APK',
  quoteText:
    '“Before Scace POS, branch cashiers wrote M-Pesa confirmation codes onto paper slips for two hours after closing. Today every till closes in ten minutes with exact KRA eTIMS parity.”',
  quoteAuthor: 'Elena Rostova',
  quoteRole: 'Head of Operations, Nairobi Bakehouse',
  quoteMedia: {
    fallbackKey: 'elenaAvatar',
    fallbackInitials: 'ER',
    alt: 'Elena Rostova, Head of Operations',
  },
  showcaseMedia: SEED_HOME_PAGE.showcaseMedia,
  ctaEyebrow: 'Deploy at Your Counter',
  ctaHeadline: 'Launch Scace POS across your branches in 48 hours',
  ctaDescription:
    'Includes full M-Pesa Paybill/Till pairing, KRA eTIMS CU setup, and guided cashier training.',
  ctaPrimaryLabel: 'Start 14-Day Free Trial',
  ctaPrimaryTo: 'https://auth.scace.io/sign-up',
  ctaSecondaryLabel: 'Book Guided POS Walkthrough',
  ctaSecondaryTo: '/demo',
  seo: SEED_PAGE_SEO['/pos'],
};

export const SEED_PRODUCTION_PAGE: ProductionPageData = {
  heroEyebrow: 'Scace Production · Recipes, BOMs & Batch QC',
  heroHeadlinePrefix: 'Protect factory margins with',
  heroHeadlineAccent: 'automated',
  heroHeadlineSuffix: 'BOM drawdowns',
  heroDescription:
    'Built for central kitchens, bakeries, and light manufacturers. Deduct raw materials by recipe automatically, monitor oven and extraction line yield in real time, and release QC-approved units directly to retail branches.',
  primaryCtaLabel: 'Start 14-Day Production Trial',
  primaryCtaTo: 'https://auth.scace.io/sign-up',
  secondaryCtaLabel: 'Inspect Live Batch Floor',
  secondaryCtaTo: '#production-workbench',
  trustItems: ['Live bi-directional sync with Scace ERP & POS', 'Lot-to-shelf batch traceability'],
  benchmarkLabel: 'Floor Telemetry · Central Bakehouse & Kitchen',
  benchmarkHeadline: '-14.2% Shrinkage Drop',
  benchmarkSubtext: '99.4% QC Pass Rate',
  workbenchEyebrow: '01. Interactive Floor Workbench',
  workbenchHeadline: 'Production Floor, BOMs & Batch QC',
  workbenchDescription:
    'Select any production batch below to toggle raw ingredient drawdowns, simulate line yield adjustments, or approve quality control to release stock to Scace ERP.',
  pillarsEyebrow: '02. Margin Control',
  pillarsHeadline: 'Stop losing raw ingredients between receiving and bake-off',
  pillars: [
    {
      id: 'prod-p1',
      code: '01',
      title: 'Automatic Recipe BOM Drawdowns',
      description:
        'Raw flour, butter, packaging sleeves, and sub-assemblies deduct automatically from Central Hub ERP stock the moment a work order hits the floor.',
      metricValue: '-14.2% Ingredient Shrinkage',
    },
    {
      id: 'prod-p2',
      code: '02',
      title: 'Real-Time Yield & Spoilage Capture',
      description:
        'Track oven trim, moisture loss, and rejected units per station so finance knows true unit COGS in Ksh before batches hit retail shelves.',
      metricValue: '98.4% Avg Line Yield',
    },
    {
      id: 'prod-p3',
      code: '03',
      title: 'One-Tap Release to Branch Transfers',
      description:
        'Once QA approves batch seal and weight checks, finished SKUs immediately become available for inter-branch dispatch to Westlands or Mombasa stores.',
      metricValue: '100% Lot-to-Shelf Traceability',
    },
  ],
  quoteText:
    '“Linking our bakery recipes directly to ERP flour and butter stock exposed 14% unaccounted shrinkage in the first month. Now every batch release updates outlet replenishment automatically.”',
  quoteAuthor: 'Marcus Vance',
  quoteRole: 'Production Operations Lead, Nairobi Bakehouse',
  quoteMedia: {
    fallbackKey: 'marcusAvatar',
    fallbackInitials: 'MV',
    alt: 'Marcus Vance, Production Operations Lead',
  },
  ctaEyebrow: 'Start on Your Floor',
  ctaHeadline: 'Import your recipe BOMs and go live in days',
  ctaDescription:
    'Our onboarding engineers migrate your SKU recipes, station steps, and warehouse par levels into your 14-day sandbox.',
  ctaPrimaryLabel: 'Start 14-Day Free Trial',
  ctaPrimaryTo: 'https://auth.scace.io/sign-up',
  ctaSecondaryLabel: 'Book Guided Floor Walkthrough',
  ctaSecondaryTo: '/demo',
  seo: SEED_PAGE_SEO['/production'],
};

export const SEED_BLOGS_PAGE: BlogsPageData = {
  heroEyebrow: 'SCACE JOURNAL · OPERATIONS & ENGINEERING',
  heroHeadlinePrefix: 'Field playbooks for',
  heroHeadlineAccent: 'modern',
  heroHeadlineSuffix: 'multi-branch teams',
  heroDescription:
    'Practical guides from East African retail operators and Scace engineers on M-Pesa reconciliation, eTIMS tax signing, recipe BOMs, and Android floor workflows.',
  searchPlaceholder: 'Search playbooks...',
  emptyStateMessage: 'No articles matched your current filters.',
  resetButtonLabel: 'Reset Blog Filters',
  ctaEyebrow: 'LIVE OPERATIONS WALKTHROUGH',
  ctaHeadline: 'Want to see these workflows running across your branches?',
  ctaDescription:
    'Book a 25-minute technical walkthrough with our Kenyan team or explore how each Scace module fits your floor.',
  ctaPrimaryLabel: 'Schedule Live Demo',
  ctaPrimaryTo: '/demo',
  ctaSecondaryLabel: 'Explore Suite',
  ctaSecondaryTo: '/solutions',
  detailBackLabel: 'All Operations Playbooks',
  detailNotFoundEyebrow: 'ARTICLE NOT FOUND',
  detailNotFoundTitle: "We couldn't find that Scace article",
  detailNotFoundDescription:
    'It may have moved or been archived. Browse all published operations playbooks instead.',
  detailTakeawaysLabel: 'KEY OPERATIONAL TAKEAWAYS',
  detailContinueLabel: 'Continue Reading',
  detailViewAllLabel: 'View all articles →',
  seo: SEED_PAGE_SEO['/blogs'],
};

export const SEED_DEMO_PAGE: DemoPageData = {
  heroEyebrow: 'BOOK A WALKTHROUGH',
  heroHeadlinePrefix: 'See how Scace fits your',
  heroHeadlineAccent: 'exact',
  heroHeadlineSuffix: 'workflow',
  heroDescription:
    "Schedule a tailored 25-minute session with our Nairobi solutions engineers. Every workspace includes Scace's core multi-branch stock ledger by default—we'll map your POS registers, production BOMs, and shift rosters live.",
  agendaHeading: "WHAT WE'LL COVER",
  agendaBullets: [
    'Included Core Ledger: branch transfers & supplier POs',
    'M-Pesa STK Push & KRA eTIMS counter checkout',
    'Industry recipe BOMs & Workforce Android shifts',
  ],
  contactName: 'Marcus Vance',
  contactRole: 'Solutions Lead · East Africa',
  contactMedia: {
    fallbackKey: 'marcusAvatar',
    fallbackInitials: 'MV',
    alt: 'Marcus Vance, Solutions Lead East Africa',
  },
  formHeading: 'Request a Personalized Demo',
  formSubheading: 'Tell us about your outlets and which workflows you want to see live.',
  moduleOptions: [
    'Scace POS & M-Pesa STK',
    'Scace Production & BOMs',
    'Workforce Android',
    'Replenishment & Supplier POs',
    'KRA eTIMS & Accounting Sync',
    'Scace Auth & Branch Governance',
  ],
  industryOptions: [
    'Bakery & Patisserie',
    'Restaurant, Café & Quick Service',
    'Retail Chain & Mini-Mart',
    'Food Processing & Manufacturing',
    'Wholesale & Multi-Depot Distribution',
  ],
  branchCountOptions: ['1 – 2 locations', '3 – 10 locations', '11 – 25 locations', '26+ locations'],
  submitButtonLabel: 'Book 25-Minute Walkthrough',
  successTitle: 'Demo request received!',
  successMessage: "We've saved your request and will send calendar options shortly.",
  errorMessage:
    'We could not save your demo request right now. Please try again in a moment or email us directly.',
  seo: SEED_PAGE_SEO['/demo'],
};

export const SEED_DOWNLOADS_PAGE: DownloadsPageData = {
  heroEyebrow: 'OFFICIAL SCACE RELEASES',
  heroHeadlinePrefix: 'Download the latest',
  heroHeadlineAccent: 'Scace Android & POS',
  heroHeadlineSuffix: 'releases',
  heroDescription:
    'Every official installer is delivered directly through Scace, complete with SHA-256 checksums for counter verification.',
  androidCardTitle: 'Scace Android App',
  androidCardDescription:
    'Run mobile POS checkouts, branch stock transfers, biometric shift clock-ins, and guided floor checklists on Android tablets and handhelds—with offline queue sync built in.',
  posCardTitle: 'Scace POS Desktop App',
  posCardDescription:
    'Native desktop counter register with local SQLite offline resilience, USB/network thermal printer support, M-Pesa Daraja STK Push, and direct KRA eTIMS CU fiscal signing.',
  verifyHeading: '01. Verify SHA-256 & Deploy to Branch Hardware',
  verifyDescription:
    'Before provisioning Android handhelds or counter POS terminals, compare the downloaded file checksum against the published SHA-256 digest:',
  recentTagsHeading: '02. Recent Release Tags',
  recentTagsDescription:
    'Browse changelog notes or pin a specific release tag for your branch rollout.',
  bottomCtaLabel: 'Need Rollout Assistance? Book Demo',
  bottomCtaTo: '/demo',
  seo: SEED_PAGE_SEO['/downloads'],
};
