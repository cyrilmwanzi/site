import {defineArrayMember, defineField, defineType} from 'sanity';

export const seoMetadataSchema = defineType({
  name: 'seoMetadata',
  title: 'SEO & Social Metadata',
  type: 'object',
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta Title (30–60 chars recommended)',
      type: 'string',
      validation: (rule) => rule.max(70).warning('Keep meta titles concise for search snippets.'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description (120–160 chars recommended)',
      type: 'text',
      rows: 3,
      validation: (rule) =>
        rule.max(170).warning('Keep meta descriptions under 165 characters to avoid truncation.'),
    }),
    defineField({
      name: 'focusKeywords',
      title: 'Target Keywords',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'ogImage',
      title: 'OpenGraph Social Card Image (1200×630 WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'canonicalPath',
      title: 'Canonical Route Path Override',
      type: 'string',
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from Search Engines (noindex)',
      type: 'boolean',
      initialValue: false,
    }),
  ],
});

export const siteSettingsSchema = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'brandName',
      title: 'Brand Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'contactEmail',
      title: 'Contact Email',
      type: 'string',
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: 'contactPhone',
      title: 'Contact Phone',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'regionsLabel',
      title: 'Regional Hubs Label',
      type: 'string',
    }),
    defineField({
      name: 'copyrightText',
      title: 'Copyright Notice',
      type: 'string',
    }),
    defineField({
      name: 'siteUrl',
      title: 'Canonical Site URL (e.g. https://scace.io)',
      type: 'url',
    }),
    defineField({
      name: 'twitterHandle',
      title: 'X / Twitter Handle (e.g. @scacecloud)',
      type: 'string',
    }),
    defineField({
      name: 'defaultSeoTitle',
      title: 'Default SEO Title',
      type: 'string',
    }),
    defineField({
      name: 'defaultSeoDescription',
      title: 'Default SEO Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'defaultOgImage',
      title: 'Default Social Share Image (1200×630 WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
  ],
});

export const pageSeoSchema = defineType({
  name: 'pageSeo',
  title: 'Page SEO Configuration',
  type: 'document',
  fields: [
    defineField({
      name: 'pageLabel',
      title: 'Page Label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'routePath',
      title: 'Route Path (e.g. /solutions, /pos, /production)',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'seo',
      title: 'SEO & OpenGraph Settings',
      type: 'seoMetadata',
    }),
  ],
});

export const homePageSchema = defineType({
  name: 'homePage',
  title: 'Home Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({
      name: 'heroHeadlineAccent',
      title: 'Hero Headline Underlined Word',
      type: 'string',
    }),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'primaryCtaLabel', title: 'Primary CTA Label', type: 'string'}),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    defineField({name: 'partnerCaption', title: 'Partner Strip Caption', type: 'string'}),
    defineField({
      name: 'partners',
      title: 'Partner Logos / Names',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'suiteEyebrow', title: 'Operational Suite Eyebrow', type: 'string'}),
    defineField({name: 'suiteHeadline', title: 'Operational Suite Headline', type: 'string'}),
    defineField({
      name: 'suiteDescription',
      title: 'Operational Suite Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'erpCardTitle', title: 'Core Ledger Bento Card Title', type: 'string'}),
    defineField({
      name: 'erpCardDescription',
      title: 'Core Ledger Bento Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'posCardTitle', title: 'POS Bento Card Title', type: 'string'}),
    defineField({
      name: 'posCardDescription',
      title: 'POS Bento Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'workforceCardTitle', title: 'Workforce Card Title', type: 'string'}),
    defineField({
      name: 'workforceCardDescription',
      title: 'Workforce Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'integrationsEyebrow', title: 'Integrations Eyebrow', type: 'string'}),
    defineField({name: 'integrationsHeadline', title: 'Integrations Headline', type: 'string'}),
    defineField({
      name: 'integrationsDescription',
      title: 'Integrations Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'featuredTestimonial',
      title: 'Featured Testimonial',
      type: 'reference',
      to: [{type: 'testimonial'}],
    }),
    defineField({
      name: 'showcaseImage',
      title: 'Storefront Operations Image (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'stats',
      title: 'Platform Statistics Strip',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'value', title: 'Metric Value', type: 'string'}),
            defineField({name: 'label', title: 'Metric Label', type: 'string'}),
          ],
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'Home Page SEO & OpenGraph',
      type: 'seoMetadata',
    }),
  ],
});

export const solutionModuleSchema = defineType({
  name: 'solutionModule',
  title: 'Solution Module / Option',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Display Order', type: 'number'}),
    defineField({name: 'code', title: 'Module Code (e.g. 01 · Scace POS)', type: 'string'}),
    defineField({
      name: 'category',
      title: 'Solution Category',
      type: 'string',
      options: {
        list: ['Front-of-House & Retail', 'Manufacturing & Supply', 'People & Compliance'],
      },
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title'},
    }),
    defineField({name: 'title', title: 'Module Title', type: 'string'}),
    defineField({name: 'description', title: 'Module Description', type: 'text', rows: 3}),
    defineField({
      name: 'highlights',
      title: 'Operational Highlights',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'tags',
      title: 'Capability Tags',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'metricLabel', title: 'Highlight Card Label', type: 'string'}),
    defineField({name: 'metricBadge', title: 'Highlight Card Badge', type: 'string'}),
    defineField({name: 'metricValue', title: 'Highlight Card Primary Value', type: 'string'}),
    defineField({name: 'metricSubtext', title: 'Highlight Card Subtext', type: 'string'}),
    defineField({name: 'ctaLabel', title: 'CTA Label', type: 'string'}),
    defineField({name: 'ctaTo', title: 'Target Route', type: 'string'}),
    defineField({name: 'darkAccent', title: 'Use Dark Forest Card Theme', type: 'boolean'}),
    defineField({name: 'compactGroup', title: 'Render in Compact Group', type: 'boolean'}),
    defineField({name: 'seo', title: 'Module SEO Metadata', type: 'seoMetadata'}),
  ],
});

export const industryPageSchema = defineType({
  name: 'industryPage',
  title: 'Industry Playbook Page',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Display Order', type: 'number'}),
    defineField({
      name: 'name',
      title: 'Industry Name (e.g. Bakeries & Patisseries)',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug (e.g. bakery, restaurant)',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'tagline', title: 'Short Kicker Tagline', type: 'string'}),
    defineField({
      name: 'headline',
      title: 'Hero Headline',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'summary', title: 'Hero Summary', type: 'text', rows: 3}),
    defineField({
      name: 'coverImage',
      title: 'Industry Cover Image (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'heroMetrics',
      title: 'Benchmark Metrics',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'value', title: 'Metric Value', type: 'string'}),
            defineField({name: 'label', title: 'Metric Label', type: 'string'}),
          ],
        }),
      ],
    }),
    defineField({
      name: 'recommendedModules',
      title: 'Recommended Scace Modules',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'painSolutions',
      title: 'Challenges & How Scace Fits',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'challenge', title: 'Operational Friction', type: 'string'}),
            defineField({
              name: 'howScaceFits',
              title: 'How Scace Solves It',
              type: 'text',
              rows: 2,
            }),
            defineField({name: 'impactMetric', title: 'Measured Impact', type: 'string'}),
          ],
        }),
      ],
    }),
    defineField({
      name: 'dailyWorkflow',
      title: 'Daily Shift Timeline',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'timeWindow', title: 'Time Window', type: 'string'}),
            defineField({name: 'stageTitle', title: 'Stage Title', type: 'string'}),
            defineField({name: 'scaceModule', title: 'Scace Capability Used', type: 'string'}),
            defineField({name: 'operationalAction', title: 'Action', type: 'text', rows: 2}),
            defineField({name: 'outcome', title: 'Outcome', type: 'string'}),
          ],
        }),
      ],
    }),
    defineField({name: 'testimonialQuote', title: 'Customer Quote', type: 'text', rows: 3}),
    defineField({name: 'testimonialAuthor', title: 'Quote Author', type: 'string'}),
    defineField({name: 'testimonialRole', title: 'Author Role & Business', type: 'string'}),
    defineField({name: 'publishedAt', title: 'Updated Date', type: 'datetime'}),
    defineField({
      name: 'seo',
      title: 'SEO & OpenGraph Settings',
      type: 'seoMetadata',
    }),
  ],
});

export const integrationItemSchema = defineType({
  name: 'integrationItem',
  title: 'Integration Connector',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Display Order', type: 'number'}),
    defineField({name: 'name', title: 'Connector Name', type: 'string'}),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: ['Native', 'Messaging', 'Accounting', 'Commerce', 'Payments', 'Developer'],
      },
    }),
    defineField({name: 'badgeLabel', title: 'Badge Label', type: 'string'}),
    defineField({name: 'isNativeBadge', title: 'Highlight as Native Connector', type: 'boolean'}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 2}),
    defineField({name: 'syncCadence', title: 'Sync Cadence', type: 'string'}),
    defineField({
      name: 'iconKey',
      title: 'Icon Key',
      type: 'string',
      options: {
        list: [
          'payments',
          'receipt',
          'chat',
          'bank',
          'calculator',
          'shopping',
          'smartphone',
          'forum',
          'webhook',
          'creditCard',
          'store',
          'mail',
          'code',
        ],
      },
    }),
  ],
});

export const pricingTierSchema = defineType({
  name: 'pricingTier',
  title: 'Pricing Tier',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Display Order', type: 'number'}),
    defineField({name: 'name', title: 'Plan Name', type: 'string'}),
    defineField({name: 'monthlyPriceKsh', title: 'Monthly Price (Ksh)', type: 'number'}),
    defineField({name: 'description', title: 'Plan Description', type: 'text', rows: 2}),
    defineField({
      name: 'features',
      title: 'Included Features',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'ctaLabel', title: 'CTA Label', type: 'string'}),
    defineField({name: 'ctaTo', title: 'CTA Route', type: 'string'}),
    defineField({name: 'featured', title: 'Featured Forest Card', type: 'boolean'}),
    defineField({name: 'badgeText', title: 'Featured Badge Text', type: 'string'}),
  ],
});

export const pricingComparisonRowSchema = defineType({
  name: 'pricingComparisonRow',
  title: 'Pricing Comparison Row',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Row Order', type: 'number'}),
    defineField({name: 'capability', title: 'Module & Capability', type: 'string'}),
    defineField({name: 'starter', title: 'Starter Allowance', type: 'string'}),
    defineField({name: 'growth', title: 'Growth Allowance', type: 'string'}),
    defineField({name: 'enterprise', title: 'Enterprise Allowance', type: 'string'}),
  ],
});

export const testimonialSchema = defineType({
  name: 'testimonial',
  title: 'Customer Testimonial',
  type: 'document',
  fields: [
    defineField({name: 'quote', title: 'Quote', type: 'text', rows: 3}),
    defineField({name: 'authorName', title: 'Author Name', type: 'string'}),
    defineField({name: 'authorRole', title: 'Author Role & Company', type: 'string'}),
    defineField({
      name: 'avatar',
      title: 'Author Portrait (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({name: 'featured', title: 'Featured on Home Page', type: 'boolean'}),
  ],
});

export const demoLeadSchema = defineType({
  name: 'demoLead',
  title: 'Demo Request Lead',
  type: 'document',
  fields: [
    defineField({name: 'fullName', title: 'Full Name', type: 'string'}),
    defineField({name: 'workEmail', title: 'Work Email', type: 'string'}),
    defineField({name: 'companyName', title: 'Company Name', type: 'string'}),
    defineField({name: 'branchCount', title: 'Branches / Locations', type: 'string'}),
    defineField({name: 'industryFocus', title: 'Industry Vertical', type: 'string'}),
    defineField({
      name: 'selectedModules',
      title: 'Requested Modules',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'submittedAt', title: 'Submitted At', type: 'datetime'}),
  ],
});

export const blogPostSchema = defineType({
  name: 'blogPost',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Article Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: ['Inventory & ERP', 'POS & M-Pesa', 'Production', 'Workforce'],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published Date',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'readTime',
      title: 'Estimated Read Time (e.g. 6 min read)',
      type: 'string',
    }),
    defineField({
      name: 'featured',
      title: 'Feature as Lead Story',
      type: 'boolean',
    }),
    defineField({
      name: 'excerpt',
      title: 'Short Excerpt',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({name: 'authorName', title: 'Author Name', type: 'string'}),
    defineField({name: 'authorRole', title: 'Author Role', type: 'string'}),
    defineField({
      name: 'authorAvatar',
      title: 'Author Portrait (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'keyTakeaways',
      title: 'Key Operational Takeaways',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'sections',
      title: 'Article Body Sections',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'heading', title: 'Section Heading', type: 'string'}),
            defineField({
              name: 'paragraphs',
              title: 'Paragraphs',
              type: 'array',
              of: [defineArrayMember({type: 'text', rows: 4})],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'SEO & OpenGraph Settings',
      type: 'seoMetadata',
    }),
    defineField({name: 'seoTitle', title: 'Legacy SEO Title Override', type: 'string'}),
    defineField({
      name: 'seoDescription',
      title: 'Legacy SEO Description Override',
      type: 'text',
      rows: 2,
    }),
  ],
});

export const workforcePageSchema = defineType({
  name: 'workforcePage',
  title: 'Workforce Android Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({
      name: 'heroHeadlineAccent',
      title: 'Hero Headline Underlined Word',
      type: 'string',
    }),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'primaryCtaLabel', title: 'Primary CTA Label', type: 'string'}),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    defineField({name: 'androidVersionBadge', title: 'Android Companion Label', type: 'string'}),
    defineField({name: 'deviceBranchLabel', title: 'Preview Device Branch Label', type: 'string'}),
    defineField({name: 'featuresEyebrow', title: 'Features Section Eyebrow', type: 'string'}),
    defineField({name: 'featuresHeadline', title: 'Features Section Headline', type: 'string'}),
    defineField({
      name: 'featuresDescription',
      title: 'Features Section Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'features',
      title: 'Workforce Feature Pillars',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'id', title: 'Feature ID', type: 'string'}),
            defineField({name: 'tag', title: 'Short Category Label', type: 'string'}),
            defineField({name: 'title', title: 'Feature Title', type: 'string'}),
            defineField({name: 'description', title: 'Feature Explanation', type: 'text', rows: 3}),
            defineField({name: 'metricLabel', title: 'Metric Label', type: 'string'}),
            defineField({name: 'metricValue', title: 'Metric Value', type: 'string'}),
          ],
        }),
      ],
    }),
    defineField({name: 'floorConsoleEyebrow', title: 'Console Section Eyebrow', type: 'string'}),
    defineField({name: 'floorConsoleHeadline', title: 'Console Section Headline', type: 'string'}),
    defineField({
      name: 'floorConsoleDescription',
      title: 'Console Section Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'checklistTemplates',
      title: 'Android Shift Checklist Items',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'id', title: 'Checklist Item ID', type: 'string'}),
            defineField({name: 'title', title: 'Checklist Task', type: 'string'}),
            defineField({
              name: 'windowLabel',
              title: 'Shift Window (e.g. 05:30 AM)',
              type: 'string',
            }),
            defineField({name: 'station', title: 'Station / Area', type: 'string'}),
            defineField({name: 'completed', title: 'Default Completed', type: 'boolean'}),
          ],
        }),
      ],
    }),
    defineField({name: 'proofQuote', title: 'Operations Testimonial Quote', type: 'text', rows: 3}),
    defineField({name: 'proofAuthor', title: 'Testimonial Author', type: 'string'}),
    defineField({name: 'proofRole', title: 'Author Role & Organization', type: 'string'}),
    defineField({
      name: 'proofAvatar',
      title: 'Testimonial Author Portrait (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'showcaseImage',
      title: 'Floor Operations Showcase Image (Served as WebP)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({name: 'ctaEyebrow', title: 'Bottom CTA Eyebrow', type: 'string'}),
    defineField({name: 'ctaHeadline', title: 'Bottom CTA Headline', type: 'string'}),
    defineField({name: 'ctaDescription', title: 'Bottom CTA Description', type: 'text', rows: 2}),
    defineField({
      name: 'seo',
      title: 'Workforce Page SEO & OpenGraph',
      type: 'seoMetadata',
    }),
  ],
});

export const sanitySchemaTypes = [
  seoMetadataSchema,
  siteSettingsSchema,
  pageSeoSchema,
  homePageSchema,
  workforcePageSchema,
  solutionModuleSchema,
  industryPageSchema,
  integrationItemSchema,
  pricingTierSchema,
  pricingComparisonRowSchema,
  testimonialSchema,
  demoLeadSchema,
  blogPostSchema,
];
