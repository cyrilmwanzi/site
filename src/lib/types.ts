import type {LocalMediaKey} from './assets';

export interface SanityImageAsset {
  _type?: 'image';
  asset?: {
    _ref?: string;
    _type?: 'reference';
    url?: string;
  };
  alt?: string;
  hotspot?: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
}

export interface MediaSource {
  sanityImage?: SanityImageAsset | null;
  fallbackKey?: LocalMediaKey;
  fallbackInitials?: string;
  alt: string;
}

export interface SanitySeoFields {
  metaTitle?: string;
  metaDescription?: string;
  focusKeywords?: string[];
  ogImage?: SanityImageAsset | null;
  canonicalPath?: string;
  noIndex?: boolean;
}

export interface PageSeoDocument extends SanitySeoFields {
  routePath: string;
  pageLabel?: string;
}

export interface LinkItem {
  label: string;
  href: string;
}

export interface NavItem extends LinkItem {
  children?: LinkItem[];
}

export interface FooterColumn {
  title: string;
  links: LinkItem[];
}

export interface SocialLinkItem extends LinkItem {
  platform: string;
}

export interface PreFooterBanner {
  hidden?: boolean;
  eyebrow?: string;
  headlinePrefix?: string;
  headlineAccent?: string;
  headlineSuffix?: string;
  description?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface SeoOrganizationData {
  legalName?: string;
  description?: string;
  applicationCategory?: string;
  applicationSubCategory?: string;
  operatingSystem?: string;
  featureList?: string[];
  areaServed?: string[];
}

export interface SiteSettingsData {
  brandName: string;
  contactEmail: string;
  contactPhone: string;
  regionsLabel: string;
  copyrightText: string;
  siteUrl?: string;
  twitterHandle?: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultOgImage?: SanityImageAsset | null;
  mainNav?: NavItem[];
  mobileExtraNav?: LinkItem[];
  headerSecondaryCta?: LinkItem;
  headerPrimaryCta?: LinkItem;
  footerColumns?: FooterColumn[];
  compactFooterLinks?: LinkItem[];
  socialLinks?: SocialLinkItem[];
  preFooter?: PreFooterBanner;
  seoOrganization?: SeoOrganizationData;
}

export interface FloatingAvatarItem {
  id: string;
  name: string;
  role: string;
  initials: string;
  positionClass: string;
  arrowDirection: 'left' | 'right';
  isMonogramOnly?: boolean;
  media: MediaSource;
}

export interface RevenueMonthPoint {
  month: string;
  amountKsh: number;
  label: string;
  branchesActive: number;
  highlighted?: boolean;
}

export interface AlertChannelItem {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

export interface FloorActivityItem {
  id: string;
  authorName: string;
  role: string;
  timestamp: string;
  message: string;
  media: MediaSource;
}

export interface HomePillarModuleItem {
  id: string;
  code: string;
  title: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  ctaLabel: string;
  ctaTo: string;
  darkAccent?: boolean;
}

export interface HomeHiddenSections {
  partners?: boolean;
  suite?: boolean;
  ops?: boolean;
  integrations?: boolean;
  testimonial?: boolean;
  industries?: boolean;
  faq?: boolean;
  preFooter?: boolean;
}

export interface HomePageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  partnerCaption: string;
  partners: string[];
  avatars: FloatingAvatarItem[];
  suiteSectionNumber?: string;
  suiteEyebrow: string;
  suiteHeadline: string;
  suiteDescription: string;
  suiteTabLabels?: string[];
  erpCardTitle: string;
  erpCardDescription: string;
  erpBranchLabel: string;
  erpGrowthBadge: string;
  erpCtaLabel?: string;
  erpCtaTo?: string;
  erpMonthlyRevenue: RevenueMonthPoint[];
  posCardTitle: string;
  posCardDescription: string;
  posCtaLabel?: string;
  posCtaTo?: string;
  posChannels: AlertChannelItem[];
  workforceCardTitle: string;
  workforceCardDescription: string;
  productionCtaLabel?: string;
  productionCtaTo?: string;
  workforceCtaLabel?: string;
  workforceCtaTo?: string;
  floorFeed: FloorActivityItem[];
  opsEyebrow?: string;
  opsHeadline?: string;
  opsDescription?: string;
  pillarModules?: HomePillarModuleItem[];
  integrationsSectionNumber?: string;
  integrationsEyebrow: string;
  integrationsHeadline: string;
  integrationsDescription: string;
  integrationFilterLabels?: string[];
  integrationsCtaLabel?: string;
  integrationsCtaTo?: string;
  testimonialBadge?: string;
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  testimonialMedia: MediaSource;
  complianceLine?: string;
  stats: Array<{value: string; label: string}>;
  industriesEyebrow?: string;
  industriesHeadline?: string;
  industriesDescription?: string;
  industriesCtaLabel?: string;
  industriesCtaTo?: string;
  industryCardCtaLabel?: string;
  preFooterHeadlinePrefix: string;
  preFooterHeadlineAccent: string;
  preFooterHeadlineSuffix: string;
  preFooterDescription?: string;
  preFooterPrimaryCtaLabel?: string;
  preFooterPrimaryCtaTo?: string;
  preFooterSecondaryCtaLabel?: string;
  preFooterSecondaryCtaTo?: string;
  showcaseMedia: MediaSource;
  aboutSummary?: string;
  faqHeading?: string;
  faqs?: Array<{question: string; answer: string}>;
  hiddenSections?: HomeHiddenSections;
  seo?: SanitySeoFields;
}

export type SolutionCategory =
  'Front-of-House & Retail' | 'Manufacturing & Supply' | 'People & Compliance';

export interface SolutionModuleItem {
  id: string;
  slug: string;
  code: string;
  category?: SolutionCategory;
  title: string;
  description: string;
  highlights?: string[];
  tags: string[];
  metricLabel: string;
  metricBadge: string;
  metricValue: string;
  metricSubtext: string;
  ctaLabel: string;
  ctaTo: string;
  darkAccent?: boolean;
  compactGroup?: boolean;
  seo?: SanitySeoFields;
}

export interface IndustryWorkflowStep {
  timeWindow: string;
  stageTitle: string;
  scaceModule: string;
  operationalAction: string;
  outcome: string;
}

export interface IndustryPainSolution {
  challenge: string;
  howScaceFits: string;
  impactMetric: string;
}

export interface IndustryProfileItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  headline: string;
  summary: string;
  heroMetrics: Array<{value: string; label: string}>;
  recommendedModules: string[];
  painSolutions: IndustryPainSolution[];
  dailyWorkflow: IndustryWorkflowStep[];
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  coverMedia: MediaSource;
  publishedAt?: string;
  seo?: SanitySeoFields;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: 'Native' | 'Messaging' | 'Accounting' | 'Commerce' | 'Payments' | 'Developer';
  badgeLabel: string;
  isNativeBadge?: boolean;
  description: string;
  syncCadence: string;
  iconKey:
    | 'payments'
    | 'receipt'
    | 'chat'
    | 'bank'
    | 'calculator'
    | 'shopping'
    | 'smartphone'
    | 'forum'
    | 'webhook'
    | 'creditCard'
    | 'store'
    | 'mail'
    | 'code';
}

export interface PricingTierItem {
  id: string;
  name: string;
  monthlyPriceKsh: number;
  description: string;
  features: string[];
  ctaLabel: string;
  ctaTo: string;
  featured?: boolean;
  badgeText?: string;
}

export interface ComparisonRowItem {
  id: string;
  capability: string;
  starter: string;
  growth: string;
  enterprise: string;
}

export interface ErpBranchItem {
  id: string;
  name: string;
  city: string;
  valuationKsh: number;
  activeSkus: number;
  openPOs: number;
  status: 'Nominal' | 'Restock Due';
}

export interface StockTransferItem {
  id: string;
  reference: string;
  fromBranch: string;
  toBranch: string;
  skuSummary: string;
  quantity: number;
  valueKsh: number;
  status: 'Pending Receipt' | 'Approved' | 'Discrepancy';
}

export interface PosCatalogItem {
  id: string;
  sku: string;
  name: string;
  category: 'Bakery' | 'Beverages' | 'Groceries' | 'Packaging';
  priceKsh: number;
  stockQty: number;
}

export interface ProductionBatchItem {
  id: string;
  batchCode: string;
  recipeName: string;
  lineName: string;
  targetUnits: number;
  yieldPercent: number;
  status: 'In Progress' | 'QC Pending' | 'Passed';
  ingredients: Array<{name: string; qtyRequired: string; deducted: boolean}>;
}

export interface WorkforceShiftItem {
  id: string;
  staffName: string;
  role: string;
  branch: string;
  shiftWindow: string;
  clockedIn: boolean;
  tasksCompleted: number;
  totalTasks: number;
  swapRequested?: boolean;
}

export interface WorkforceFeatureCard {
  id: string;
  tag: string;
  title: string;
  description: string;
  metricLabel: string;
  metricValue: string;
}

export interface WorkforceChecklistPreview {
  id: string;
  title: string;
  windowLabel: string;
  station: string;
  completed: boolean;
}

export interface WorkforcePageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  heroTrustItems?: string[];
  primaryCtaLabel: string;
  primaryCtaTo?: string;
  secondaryCtaLabel: string;
  secondaryCtaTo?: string;
  androidVersionBadge: string;
  deviceBranchLabel: string;
  devicePersonaName?: string;
  devicePersonaRole?: string;
  deviceOfflineNote?: string;
  featuresEyebrow: string;
  featuresHeadline: string;
  featuresDescription: string;
  features: WorkforceFeatureCard[];
  floorConsoleEyebrow: string;
  floorConsoleHeadline: string;
  floorConsoleDescription: string;
  checklistTemplates: WorkforceChecklistPreview[];
  downloadsHeading?: string;
  downloadsDescription?: string;
  proofEyebrow?: string;
  proofQuote: string;
  proofAuthor: string;
  proofRole: string;
  proofMedia: MediaSource;
  ctaEyebrow: string;
  ctaHeadline: string;
  ctaDescription: string;
  ctaPrimaryLabel?: string;
  ctaPrimaryTo?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryTo?: string;
  showcaseMedia: MediaSource;
  hiddenSections?: {
    features?: boolean;
    console?: boolean;
    downloads?: boolean;
    proof?: boolean;
    cta?: boolean;
  };
  seo?: SanitySeoFields;
}

export interface SimplePillarItem {
  id: string;
  code?: string;
  title: string;
  description: string;
  metricLabel?: string;
  metricValue?: string;
}

export interface SolutionsPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  foundationEyebrow: string;
  foundationHeadline: string;
  foundationDescription: string;
  foundationCtaLabel: string;
  foundationCtaTo: string;
  foundationMetrics: Array<{value: string; label: string}>;
  builtInPillars: SimplePillarItem[];
  catalogEyebrow: string;
  catalogHeadline: string;
  industriesEyebrow: string;
  industriesHeadline: string;
  industriesDescription: string;
  industriesCtaLabel: string;
  industriesCtaTo: string;
  fieldOpsEyebrow: string;
  fieldOpsHeadline: string;
  fieldOpsDescription: string;
  fieldOpsPrimaryCtaLabel: string;
  fieldOpsPrimaryCtaTo: string;
  fieldOpsSecondaryCtaLabel: string;
  fieldOpsSecondaryCtaTo: string;
  fieldOpsMedia: MediaSource;
  hiddenSections?: {
    foundation?: boolean;
    industries?: boolean;
    fieldOps?: boolean;
  };
  seo?: SanitySeoFields;
}

export interface IndustriesPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  cardCtaLabel: string;
  emptyStateMessage: string;
  detailBackLabel: string;
  detailNotFoundTitle: string;
  detailNotFoundDescription: string;
  detailPrimaryCtaLabel: string;
  detailPrimaryCtaTo: string;
  detailSecondaryCtaLabel: string;
  detailSecondaryCtaTo: string;
  detailAllSolutionsLabel: string;
  detailPricingLabel: string;
  seo?: SanitySeoFields;
}

export interface IntegrationsPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  searchPlaceholder: string;
  emptyStateMessage: string;
  resetButtonLabel: string;
  webhookSlaNote: string;
  seo?: SanitySeoFields;
}

export interface PricingPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  monthlyLabel: string;
  annualLabel: string;
  comparisonTitle: string;
  comparisonSubtitle: string;
  capabilityColumnLabel: string;
  starterColumnLabel: string;
  growthColumnLabel: string;
  enterpriseColumnLabel: string;
  seo?: SanitySeoFields;
}

export interface ErpPageData {
  eyebrow: string;
  headline: string;
  description: string;
  openPosCtaLabel: string;
  openPosCtaTo: string;
  branchesHeading: string;
  transfersHeading: string;
  seo?: SanitySeoFields;
}

export interface PosPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  trustItems: string[];
  benchmarkLabel: string;
  benchmarkHeadline: string;
  benchmarkSubtext: string;
  sandboxEyebrow: string;
  sandboxHeadline: string;
  sandboxDescription: string;
  capabilitiesEyebrow: string;
  capabilitiesHeadline: string;
  capabilities: SimplePillarItem[];
  downloadsEyebrow: string;
  downloadsHeadline: string;
  downloadsDescription: string;
  quoteText: string;
  quoteAuthor: string;
  quoteRole: string;
  quoteMedia: MediaSource;
  showcaseMedia: MediaSource;
  ctaEyebrow: string;
  ctaHeadline: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaPrimaryTo: string;
  ctaSecondaryLabel: string;
  ctaSecondaryTo: string;
  hiddenSections?: {
    sandbox?: boolean;
    capabilities?: boolean;
    downloads?: boolean;
    quote?: boolean;
    cta?: boolean;
  };
  seo?: SanitySeoFields;
}

export interface ProductionPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  trustItems: string[];
  benchmarkLabel: string;
  benchmarkHeadline: string;
  benchmarkSubtext: string;
  workbenchEyebrow: string;
  workbenchHeadline: string;
  workbenchDescription: string;
  pillarsEyebrow: string;
  pillarsHeadline: string;
  pillars: SimplePillarItem[];
  quoteText: string;
  quoteAuthor: string;
  quoteRole: string;
  quoteMedia: MediaSource;
  ctaEyebrow: string;
  ctaHeadline: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaPrimaryTo: string;
  ctaSecondaryLabel: string;
  ctaSecondaryTo: string;
  hiddenSections?: {
    workbench?: boolean;
    pillars?: boolean;
    quote?: boolean;
    cta?: boolean;
  };
  seo?: SanitySeoFields;
}

export interface BlogsPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  searchPlaceholder: string;
  emptyStateMessage: string;
  resetButtonLabel: string;
  ctaEyebrow: string;
  ctaHeadline: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaPrimaryTo: string;
  ctaSecondaryLabel: string;
  ctaSecondaryTo: string;
  detailBackLabel: string;
  detailNotFoundEyebrow: string;
  detailNotFoundTitle: string;
  detailNotFoundDescription: string;
  detailTakeawaysLabel: string;
  detailContinueLabel: string;
  detailViewAllLabel: string;
  seo?: SanitySeoFields;
}

export interface DemoPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  agendaHeading: string;
  agendaBullets: string[];
  contactName: string;
  contactRole: string;
  contactMedia: MediaSource;
  formHeading: string;
  formSubheading: string;
  moduleOptions: string[];
  industryOptions: string[];
  branchCountOptions: string[];
  submitButtonLabel: string;
  successTitle: string;
  successMessage: string;
  errorMessage: string;
  seo?: SanitySeoFields;
}

export interface DownloadsPageData {
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroDescription: string;
  androidCardTitle: string;
  androidCardDescription: string;
  posCardTitle: string;
  posCardDescription: string;
  verifyHeading: string;
  verifyDescription: string;
  recentTagsHeading: string;
  recentTagsDescription: string;
  bottomCtaLabel: string;
  bottomCtaTo: string;
  seo?: SanitySeoFields;
}

export interface DemoLeadInput {
  fullName: string;
  workEmail: string;
  companyName: string;
  branchCount: string;
  industryFocus?: string;
  selectedModules: string[];
}

export interface SuiteOperationalData {
  branches: ErpBranchItem[];
  transfers: StockTransferItem[];
  posCatalog: PosCatalogItem[];
  productionBatches: ProductionBatchItem[];
  shifts: WorkforceShiftItem[];
}

export type BlogCategory = 'Inventory & ERP' | 'POS & M-Pesa' | 'Production' | 'Workforce';

export interface BlogSectionItem {
  heading: string;
  paragraphs: string[];
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  featured?: boolean;
  authorName: string;
  authorRole: string;
  authorMedia: MediaSource;
  coverMedia: MediaSource;
  keyTakeaways: string[];
  sections: BlogSectionItem[];
  seoTitle?: string;
  seoDescription?: string;
  seo?: SanitySeoFields;
}

export type ReleasePlatform = 'android' | 'windows' | 'macos' | 'linux' | 'web';

export interface ReleaseAssetItem {
  id: string;
  name: string;
  label: string;
  platform: ReleasePlatform;
  architecture: string;
  extension: string;
  sizeBytes: number;
  sizeLabel: string;
  downloadUrl: string;
  sha256?: string;
  checksumFileUrl?: string;
  recommended?: boolean;
}

export interface AndroidAppRelease {
  tagName: string;
  releaseName: string;
  publishedAt: string;
  releaseUrl: string;
  apk: ReleaseAssetItem;
}

export interface PosAppRelease {
  tagName: string;
  releaseName: string;
  appVersion: string;
  publishedAt: string;
  releaseUrl: string;
  installers: ReleaseAssetItem[];
}

export interface GitHubAppReleasesPayload {
  repository: string;
  releasesUrl: string;
  source: 'github-live' | 'fallback-snapshot';
  fetchedAt: string;
  android: AndroidAppRelease;
  pos: PosAppRelease;
  recentTags: Array<{
    tagName: string;
    publishedAt: string;
    releaseUrl: string;
    hasAndroid: boolean;
    hasPos: boolean;
  }>;
}
