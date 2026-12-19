import {defineArrayMember, defineField, defineType} from 'sanity';

/**
 * Validates that a link field is either an internal path starting with `/`
 * (excluding protocol-relative `//`) or an absolute `https://` URL.
 */
function validateSafeLink(value: unknown): true | string {
  if (value === undefined || value === null || value === '') {
    return true;
  }
  if (typeof value !== 'string') {
    return 'Link must be a string starting with / or https://';
  }
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return 'Internal paths must start with a single / (e.g. /pricing).';
    }
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return true;
    }
    return 'External links must use https://';
  } catch {
    return 'Enter an internal path starting with / or a valid https:// URL.';
  }
}

function linkField(name: string, title: string, description?: string) {
  return defineField({
    name,
    title,
    description: description ?? 'Internal path starting with / (e.g. /demo) or an https:// URL.',
    type: 'string',
    validation: (rule) => rule.custom(validateSafeLink),
  });
}

function imageWithAltField(name: string, title: string, description?: string, requireAlt = true) {
  return defineField({
    name,
    title,
    description,
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Alternative Text',
        description: 'Short description for screen readers and search engines.',
        type: 'string',
        validation: requireAlt ? (rule) => rule.required() : undefined,
      }),
    ],
  });
}

function pillarArrayField(name = 'pillars', title = 'Feature Pillars') {
  return defineField({
    name,
    title,
    description: 'Repeatable cards shown in this section.',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'id', title: 'Item ID', type: 'string'}),
          defineField({name: 'code', title: 'Short Label / Code', type: 'string'}),
          defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (rule) => rule.required().max(120),
          }),
          defineField({
            name: 'description',
            title: 'Description',
            type: 'text',
            rows: 3,
            validation: (rule) => rule.required().max(400),
          }),
          defineField({name: 'metricLabel', title: 'Metric Label', type: 'string'}),
          defineField({name: 'metricValue', title: 'Metric Value', type: 'string'}),
        ],
        preview: {select: {title: 'title', subtitle: 'code'}},
      }),
    ],
  });
}

function linkObjectMember(includeChildren = false) {
  return defineArrayMember({
    type: 'object',
    fields: [
      defineField({
        name: 'label',
        title: 'Label',
        type: 'string',
        validation: (rule) => rule.required().max(60),
      }),
      defineField({
        name: 'href',
        title: 'Link Destination',
        description: 'Internal path starting with / or an https:// URL.',
        type: 'string',
        validation: (rule) => rule.required().custom(validateSafeLink),
      }),
      ...(includeChildren
        ? [
            defineField({
              name: 'children',
              title: 'Optional Dropdown Links',
              description: 'Optional sub-links displayed beneath this navigation item.',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'label',
                      title: 'Label',
                      type: 'string',
                      validation: (rule) => rule.required().max(60),
                    }),
                    defineField({
                      name: 'href',
                      title: 'Link Destination',
                      type: 'string',
                      validation: (rule) => rule.required().custom(validateSafeLink),
                    }),
                  ],
                  preview: {select: {title: 'label', subtitle: 'href'}},
                }),
              ],
            }),
          ]
        : []),
    ],
    preview: {select: {title: 'label', subtitle: 'href'}},
  });
}

export const seoMetadataSchema = defineType({
  name: 'seoMetadata',
  title: 'SEO & Social Metadata',
  type: 'object',
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta Title',
      description: 'Search engine title tag. Recommended length: up to 60 characters.',
      type: 'string',
      validation: (rule) =>
        rule.max(70).warning('Keep meta titles up to 60 characters for search snippets.'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      description:
        'Summary shown below the title in Google. Recommended length: up to 160 characters.',
      type: 'text',
      rows: 3,
      validation: (rule) =>
        rule.max(170).warning('Keep meta descriptions up to 160 characters to avoid truncation.'),
    }),
    defineField({
      name: 'focusKeywords',
      title: 'Target Keywords',
      description: 'Comma-separated or individual search phrases this page targets.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'ogImage',
      title: 'OpenGraph Social Card Image (1200×630 WebP)',
      description: 'Image used when the link is shared on WhatsApp, LinkedIn, or X.',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'canonicalPath',
      title: 'Canonical Route Path Override',
      description: 'Optional internal path override (e.g. /pricing). Leave blank for default.',
      type: 'string',
      validation: (rule) => rule.custom(validateSafeLink),
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from Search Engines (noindex)',
      description: 'When enabled, this page is hidden from Google and omitted from sitemap.xml.',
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
      description: 'Shown in the header logo, footer, and page metadata.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'contactEmail',
      title: 'Contact Email',
      description: 'Shown in the footer and organization structured data.',
      type: 'string',
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: 'contactPhone',
      title: 'Contact Phone',
      description: 'Shown in the footer and organization structured data.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'regionsLabel',
      title: 'Regional Hubs Label',
      description: 'Short line displayed at the bottom right of the footer.',
      type: 'string',
    }),
    defineField({
      name: 'copyrightText',
      title: 'Copyright Notice',
      description: 'Legal copyright line displayed at the bottom of the footer.',
      type: 'string',
    }),
    defineField({
      name: 'siteUrl',
      title: 'Canonical Site URL',
      description: 'Primary live site origin (e.g. https://www.scace.io).',
      type: 'url',
    }),
    defineField({
      name: 'twitterHandle',
      title: 'X / Twitter Handle',
      description: 'Optional handle for social cards (e.g. @scacecloud).',
      type: 'string',
    }),
    defineField({
      name: 'defaultSeoTitle',
      title: 'Default SEO Title',
      description: 'Fallback title (up to 60 characters) when a page has no custom SEO title.',
      type: 'string',
    }),
    defineField({
      name: 'defaultSeoDescription',
      title: 'Default SEO Description',
      description: 'Fallback description (up to 160 characters) for pages without custom SEO copy.',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'defaultOgImage',
      title: 'Default Social Share Image (1200×630 WebP)',
      description: 'Fallback share card image used when a page does not specify one.',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative Text', type: 'string'})],
    }),
    defineField({
      name: 'mainNav',
      title: 'Main Navigation Links',
      description: 'Primary links displayed in the top header and mobile drawer.',
      type: 'array',
      of: [linkObjectMember(true)],
    }),
    defineField({
      name: 'mobileExtraNav',
      title: 'Mobile Drawer Extra Links',
      description: 'Additional links shown at the bottom of the mobile navigation drawer.',
      type: 'array',
      of: [linkObjectMember(false)],
    }),
    defineField({
      name: 'headerSecondaryCta',
      title: 'Header Secondary Button (e.g. Log In)',
      description: 'Subtle action link on the top right of the header.',
      type: 'object',
      fields: [
        defineField({name: 'label', title: 'Button Label', type: 'string'}),
        linkField('href', 'Link Destination'),
      ],
    }),
    defineField({
      name: 'headerPrimaryCta',
      title: 'Header Primary Button (e.g. Start Free Trial)',
      description: 'Highlighted green action button on the top right of the header.',
      type: 'object',
      fields: [
        defineField({name: 'label', title: 'Button Label', type: 'string'}),
        linkField('href', 'Link Destination'),
      ],
    }),
    defineField({
      name: 'footerColumns',
      title: 'Full Footer Columns',
      description: 'Columns shown on pages using the expanded multi-column footer.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Column Heading',
              type: 'string',
              validation: (rule) => rule.required().max(40),
            }),
            defineField({
              name: 'links',
              title: 'Column Links',
              type: 'array',
              of: [linkObjectMember(false)],
            }),
          ],
          preview: {select: {title: 'title'}},
        }),
      ],
    }),
    defineField({
      name: 'compactFooterLinks',
      title: 'Compact Footer Links',
      description: 'Single-row navigation links displayed on pages using the compact footer.',
      type: 'array',
      of: [linkObjectMember(false)],
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      description: 'Optional social profile links for footer or organization metadata.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'label', title: 'Accessible Label', type: 'string'}),
            linkField('href', 'Profile URL'),
          ],
          preview: {select: {title: 'platform', subtitle: 'href'}},
        }),
      ],
    }),
    defineField({
      name: 'preFooter',
      title: 'Shared Pre-Footer CTA Banner',
      description: 'Default dark green conversion banner rendered above the footer.',
      type: 'object',
      fields: [
        defineField({
          name: 'hidden',
          title: 'Hide Pre-Footer Banner',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({name: 'eyebrow', title: 'Eyebrow Label', type: 'string'}),
        defineField({name: 'headlinePrefix', title: 'Headline Prefix', type: 'string'}),
        defineField({name: 'headlineAccent', title: 'Headline Underlined Word', type: 'string'}),
        defineField({name: 'headlineSuffix', title: 'Headline Suffix', type: 'string'}),
        defineField({name: 'description', title: 'Supporting Copy', type: 'text', rows: 2}),
        defineField({name: 'primaryCtaLabel', title: 'Primary Button Label', type: 'string'}),
        linkField('primaryCtaHref', 'Primary Button Destination'),
        defineField({name: 'secondaryCtaLabel', title: 'Secondary Button Label', type: 'string'}),
        linkField('secondaryCtaHref', 'Secondary Button Destination'),
      ],
    }),
    defineField({
      name: 'seoOrganization',
      title: 'Organization Structured Data (JSON-LD)',
      description: 'Factual details published for search engines and AI assistants.',
      type: 'object',
      fields: [
        defineField({name: 'legalName', title: 'Organization / App Name', type: 'string'}),
        defineField({
          name: 'description',
          title: 'Structured Data Description',
          type: 'text',
          rows: 3,
        }),
        defineField({
          name: 'applicationCategory',
          title: 'Application Category (schema.org)',
          type: 'string',
        }),
        defineField({
          name: 'applicationSubCategory',
          title: 'Application Subcategory',
          type: 'string',
        }),
        defineField({
          name: 'operatingSystem',
          title: 'Supported Operating Systems',
          type: 'string',
        }),
        defineField({
          name: 'featureList',
          title: 'Key Capabilities List',
          type: 'array',
          of: [defineArrayMember({type: 'string'})],
        }),
        defineField({
          name: 'areaServed',
          title: 'ISO Country Codes Served (e.g. KE, UG, RW)',
          type: 'array',
          of: [defineArrayMember({type: 'string'})],
        }),
      ],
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
      description: 'Human-friendly label identifying the route inside Studio.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'routePath',
      title: 'Route Path (e.g. /solutions, /pos, /production)',
      description: 'Must start with / and match the live page path exactly.',
      type: 'string',
      validation: (rule) => rule.required().custom(validateSafeLink),
    }),
    defineField({
      name: 'seo',
      title: 'SEO & OpenGraph Settings',
      type: 'seoMetadata',
    }),
  ],
  preview: {select: {title: 'pageLabel', subtitle: 'routePath'}},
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
    linkField('primaryCtaTo', 'Primary CTA Destination'),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    linkField('secondaryCtaTo', 'Secondary CTA Destination'),
    defineField({name: 'partnerCaption', title: 'Partner Strip Caption', type: 'string'}),
    defineField({
      name: 'partners',
      title: 'Partner Logos / Names',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'avatars',
      title: 'Floating Hero Team Avatars',
      description: 'Optional list of team callouts shown beside the hero headline.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'id', title: 'ID', type: 'string'}),
            defineField({name: 'name', title: 'Name', type: 'string'}),
            defineField({name: 'role', title: 'Role', type: 'string'}),
            defineField({name: 'initials', title: 'Initials', type: 'string'}),
            defineField({name: 'positionClass', title: 'Position Class', type: 'string'}),
            defineField({
              name: 'arrowDirection',
              title: 'Arrow Direction',
              type: 'string',
              options: {list: ['left', 'right']},
            }),
            defineField({name: 'isMonogramOnly', title: 'Monogram Only', type: 'boolean'}),
            imageWithAltField('avatar', 'Portrait Image', 'Optional portrait photo.', false),
          ],
          preview: {select: {title: 'name', subtitle: 'role'}},
        }),
      ],
    }),
    defineField({
      name: 'suiteSectionNumber',
      title: 'Suite Section Number (e.g. 01.)',
      type: 'string',
    }),
    defineField({name: 'suiteEyebrow', title: 'Operational Suite Eyebrow', type: 'string'}),
    defineField({name: 'suiteHeadline', title: 'Operational Suite Headline', type: 'string'}),
    defineField({
      name: 'suiteDescription',
      title: 'Operational Suite Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'suiteTabLabels',
      title: 'Mobile Suite Tab Labels (4 items)',
      description: 'Labels shown in order for Core Ledger, POS, Production, and Workforce.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'erpCardTitle', title: 'Core Ledger Bento Card Title', type: 'string'}),
    defineField({
      name: 'erpCardDescription',
      title: 'Core Ledger Bento Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'erpBranchLabel', title: 'Core Ledger Branch Label', type: 'string'}),
    defineField({name: 'erpGrowthBadge', title: 'Core Ledger Growth Badge', type: 'string'}),
    defineField({name: 'erpCtaLabel', title: 'Core Ledger CTA Label', type: 'string'}),
    linkField('erpCtaTo', 'Core Ledger CTA Destination'),
    defineField({
      name: 'erpMonthlyRevenue',
      title: 'Home Ledger Chart Monthly Points',
      description: 'Illustrative monthly revenue bars shown on the home page chart.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'month', title: 'Month', type: 'string'}),
            defineField({name: 'amountKsh', title: 'Amount (Ksh)', type: 'number'}),
            defineField({name: 'label', title: 'Formatted Label (e.g. Ksh 4.8M)', type: 'string'}),
            defineField({name: 'branchesActive', title: 'Active Branches', type: 'number'}),
            defineField({name: 'highlighted', title: 'Highlight Bar', type: 'boolean'}),
          ],
          preview: {select: {title: 'month', subtitle: 'label'}},
        }),
      ],
    }),
    defineField({name: 'posCardTitle', title: 'POS Bento Card Title', type: 'string'}),
    defineField({
      name: 'posCardDescription',
      title: 'POS Bento Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'posCtaLabel', title: 'POS Card CTA Label', type: 'string'}),
    linkField('posCtaTo', 'POS Card CTA Destination'),
    defineField({
      name: 'posChannels',
      title: 'POS Alert Channels Preview',
      description: 'Toggle rows shown in the home page POS preview card.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'id', title: 'Channel ID', type: 'string'}),
            defineField({name: 'label', title: 'Label', type: 'string'}),
            defineField({name: 'description', title: 'Description', type: 'string'}),
            defineField({name: 'enabled', title: 'Enabled by Default', type: 'boolean'}),
          ],
          preview: {select: {title: 'label', subtitle: 'description'}},
        }),
      ],
    }),
    defineField({name: 'workforceCardTitle', title: 'Workforce Card Title', type: 'string'}),
    defineField({
      name: 'workforceCardDescription',
      title: 'Workforce Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'productionCtaLabel', title: 'Production Link Label', type: 'string'}),
    linkField('productionCtaTo', 'Production Link Destination'),
    defineField({name: 'workforceCtaLabel', title: 'Workforce Link Label', type: 'string'}),
    linkField('workforceCtaTo', 'Workforce Link Destination'),
    defineField({
      name: 'floorFeed',
      title: 'Floor Activity Feed Items',
      description: 'Recent sample operational updates shown in the Workforce preview card.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'id', title: 'ID', type: 'string'}),
            defineField({name: 'authorName', title: 'Author Name', type: 'string'}),
            defineField({name: 'role', title: 'Role', type: 'string'}),
            defineField({name: 'timestamp', title: 'Timestamp (e.g. 11:18)', type: 'string'}),
            defineField({name: 'message', title: 'Message', type: 'text', rows: 2}),
            imageWithAltField('avatar', 'Author Avatar', 'Optional avatar portrait.', false),
          ],
          preview: {select: {title: 'authorName', subtitle: 'message'}},
        }),
      ],
    }),
    defineField({name: 'opsEyebrow', title: 'End-to-End Operations Eyebrow', type: 'string'}),
    defineField({name: 'opsHeadline', title: 'End-to-End Operations Headline', type: 'string'}),
    defineField({
      name: 'opsDescription',
      title: 'End-to-End Operations Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'pillarModules',
      title: 'End-to-End Operations Pillar Cards',
      description: 'Four capability cards displayed in the End-to-End Operations section.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'id', title: 'ID', type: 'string'}),
            defineField({name: 'code', title: 'Code Label', type: 'string'}),
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (rule) => rule.required().max(120),
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().max(320),
            }),
            defineField({name: 'metricLabel', title: 'Metric Label', type: 'string'}),
            defineField({name: 'metricValue', title: 'Metric Value', type: 'string'}),
            defineField({name: 'ctaLabel', title: 'CTA Label', type: 'string'}),
            linkField('ctaTo', 'CTA Destination'),
            defineField({name: 'darkAccent', title: 'Use Dark Accent Style', type: 'boolean'}),
          ],
          preview: {select: {title: 'title', subtitle: 'code'}},
        }),
      ],
    }),
    defineField({
      name: 'integrationsSectionNumber',
      title: 'Integrations Section Number (e.g. 03.)',
      type: 'string',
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
      name: 'integrationFilterLabels',
      title: 'Integration Filter Tab Labels (4 items)',
      description: 'Display labels for All, Payments & Tax, Accounting, and Messaging & API.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'integrationsCtaLabel', title: 'Integrations Link Label', type: 'string'}),
    linkField('integrationsCtaTo', 'Integrations Link Destination'),
    defineField({name: 'testimonialBadge', title: 'Testimonial Highlight Badge', type: 'string'}),
    defineField({name: 'complianceLine', title: 'Compliance Note Line', type: 'string'}),
    defineField({name: 'industriesEyebrow', title: 'Industries Section Eyebrow', type: 'string'}),
    defineField({name: 'industriesHeadline', title: 'Industries Section Headline', type: 'string'}),
    defineField({
      name: 'industriesDescription',
      title: 'Industries Section Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'industriesCtaLabel',
      title: 'Industries Section Link Label',
      type: 'string',
    }),
    linkField('industriesCtaTo', 'Industries Section Link Destination'),
    defineField({name: 'industryCardCtaLabel', title: 'Industry Card Link Label', type: 'string'}),
    defineField({
      name: 'aboutSummary',
      title: 'About Summary (answer-first paragraph)',
      description:
        'Two to four factual sentences that say what Scace is, who it is for and what it costs. Shown on the home page and read by search engines and AI assistants.',
      type: 'text',
      rows: 4,
    }),
    defineField({name: 'faqHeading', title: 'FAQ Section Heading', type: 'string'}),
    defineField({
      name: 'faqs',
      title: 'Frequently Asked Questions',
      description:
        'Shown on the home page and published as FAQ structured data. Keep answers factual.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'answer',
              title: 'Answer',
              type: 'text',
              rows: 3,
              validation: (r) => r.required(),
            }),
          ],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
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
      name: 'preFooterHeadlinePrefix',
      title: 'Pre-Footer Headline Prefix',
      type: 'string',
    }),
    defineField({
      name: 'preFooterHeadlineAccent',
      title: 'Pre-Footer Underlined Word',
      type: 'string',
    }),
    defineField({
      name: 'preFooterHeadlineSuffix',
      title: 'Pre-Footer Headline Suffix',
      type: 'string',
    }),
    defineField({
      name: 'preFooterDescription',
      title: 'Pre-Footer Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'preFooterPrimaryCtaLabel',
      title: 'Pre-Footer Primary Button Label',
      type: 'string',
    }),
    linkField('preFooterPrimaryCtaTo', 'Pre-Footer Primary Button Destination'),
    defineField({
      name: 'preFooterSecondaryCtaLabel',
      title: 'Pre-Footer Secondary Button Label',
      type: 'string',
    }),
    linkField('preFooterSecondaryCtaTo', 'Pre-Footer Secondary Button Destination'),
    defineField({
      name: 'hiddenSections',
      title: 'Section Visibility Controls',
      description: 'Toggle optional home page sections off without deleting their content.',
      type: 'object',
      fields: [
        defineField({
          name: 'partners',
          title: 'Hide Partner Strip',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'suite',
          title: 'Hide Operational Suite',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'ops',
          title: 'Hide End-to-End Operations',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'integrations',
          title: 'Hide Integrations Preview',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'testimonial',
          title: 'Hide Testimonial & Stats',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'industries',
          title: 'Hide Industry Playbooks',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({name: 'faq', title: 'Hide About & FAQ', type: 'boolean', initialValue: false}),
        defineField({
          name: 'preFooter',
          title: 'Hide Pre-Footer CTA',
          type: 'boolean',
          initialValue: false,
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
    linkField('ctaTo', 'Target Route'),
    defineField({name: 'darkAccent', title: 'Use Dark Forest Card Theme', type: 'boolean'}),
    defineField({name: 'compactGroup', title: 'Render in Compact Group', type: 'boolean'}),
    defineField({name: 'seo', title: 'Module SEO Metadata', type: 'seoMetadata'}),
  ],
  preview: {select: {title: 'title', subtitle: 'code'}},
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
  preview: {select: {title: 'name', subtitle: 'tagline'}},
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
  preview: {select: {title: 'name', subtitle: 'category'}},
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
    linkField('ctaTo', 'CTA Route'),
    defineField({name: 'featured', title: 'Featured Forest Card', type: 'boolean'}),
    defineField({name: 'badgeText', title: 'Featured Badge Text', type: 'string'}),
  ],
  preview: {select: {title: 'name', subtitle: 'badgeText'}},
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
  preview: {select: {title: 'capability'}},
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
  preview: {select: {title: 'authorName', subtitle: 'authorRole'}},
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
  preview: {select: {title: 'companyName', subtitle: 'workEmail'}},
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
  preview: {select: {title: 'title', subtitle: 'category'}},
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
    defineField({
      name: 'heroTrustItems',
      title: 'Hero Trust Bullets',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'primaryCtaLabel', title: 'Primary CTA Label', type: 'string'}),
    linkField('primaryCtaTo', 'Primary CTA Destination'),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    linkField('secondaryCtaTo', 'Secondary CTA Destination'),
    defineField({name: 'androidVersionBadge', title: 'Android Companion Label', type: 'string'}),
    defineField({name: 'deviceBranchLabel', title: 'Preview Device Branch Label', type: 'string'}),
    defineField({name: 'devicePersonaName', title: 'Device Mockup Persona Name', type: 'string'}),
    defineField({name: 'devicePersonaRole', title: 'Device Mockup Persona Role', type: 'string'}),
    defineField({name: 'deviceOfflineNote', title: 'Device Mockup Offline Note', type: 'string'}),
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
    defineField({name: 'downloadsHeading', title: 'APK Downloads Heading', type: 'string'}),
    defineField({
      name: 'downloadsDescription',
      title: 'APK Downloads Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'proofEyebrow', title: 'Customer Proof Eyebrow', type: 'string'}),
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
    defineField({name: 'ctaPrimaryLabel', title: 'Bottom Primary CTA Label', type: 'string'}),
    linkField('ctaPrimaryTo', 'Bottom Primary CTA Destination'),
    defineField({name: 'ctaSecondaryLabel', title: 'Bottom Secondary CTA Label', type: 'string'}),
    linkField('ctaSecondaryTo', 'Bottom Secondary CTA Destination'),
    defineField({
      name: 'hiddenSections',
      title: 'Section Visibility Controls',
      type: 'object',
      fields: [
        defineField({
          name: 'features',
          title: 'Hide Features Grid',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'console',
          title: 'Hide Floor Console',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'downloads',
          title: 'Hide APK Downloads',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'proof',
          title: 'Hide Customer Proof',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({name: 'cta', title: 'Hide Bottom CTA', type: 'boolean', initialValue: false}),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'Workforce Page SEO & OpenGraph',
      type: 'seoMetadata',
    }),
  ],
});

/* -------------------------------------------------------------------------- */
/*  New Page Singletons (additive, keeping existing schemas intact)           */
/* -------------------------------------------------------------------------- */

export const solutionsPageSchema = defineType({
  name: 'solutionsPage',
  title: 'Solutions Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'primaryCtaLabel', title: 'Primary CTA Label', type: 'string'}),
    linkField('primaryCtaTo', 'Primary CTA Destination'),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    linkField('secondaryCtaTo', 'Secondary CTA Destination'),
    defineField({name: 'foundationEyebrow', title: 'Foundation Card Eyebrow', type: 'string'}),
    defineField({name: 'foundationHeadline', title: 'Foundation Card Headline', type: 'string'}),
    defineField({
      name: 'foundationDescription',
      title: 'Foundation Card Description',
      type: 'text',
      rows: 3,
    }),
    defineField({name: 'foundationCtaLabel', title: 'Foundation CTA Label', type: 'string'}),
    linkField('foundationCtaTo', 'Foundation CTA Destination'),
    defineField({
      name: 'foundationMetrics',
      title: 'Foundation Metrics',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'value', title: 'Value', type: 'string'}),
            defineField({name: 'label', title: 'Label', type: 'string'}),
          ],
        }),
      ],
    }),
    pillarArrayField('builtInPillars', 'Built-In Platform Pillars'),
    defineField({name: 'catalogEyebrow', title: 'Module Catalog Eyebrow', type: 'string'}),
    defineField({name: 'catalogHeadline', title: 'Module Catalog Headline', type: 'string'}),
    defineField({name: 'industriesEyebrow', title: 'Industries Section Eyebrow', type: 'string'}),
    defineField({name: 'industriesHeadline', title: 'Industries Section Headline', type: 'string'}),
    defineField({
      name: 'industriesDescription',
      title: 'Industries Section Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'industriesCtaLabel', title: 'Industries CTA Label', type: 'string'}),
    linkField('industriesCtaTo', 'Industries CTA Destination'),
    defineField({name: 'fieldOpsEyebrow', title: 'Field Ops Banner Eyebrow', type: 'string'}),
    defineField({name: 'fieldOpsHeadline', title: 'Field Ops Banner Headline', type: 'string'}),
    defineField({
      name: 'fieldOpsDescription',
      title: 'Field Ops Banner Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'fieldOpsPrimaryCtaLabel', title: 'Field Ops Primary CTA', type: 'string'}),
    linkField('fieldOpsPrimaryCtaTo', 'Field Ops Primary Destination'),
    defineField({
      name: 'fieldOpsSecondaryCtaLabel',
      title: 'Field Ops Secondary CTA',
      type: 'string',
    }),
    linkField('fieldOpsSecondaryCtaTo', 'Field Ops Secondary Destination'),
    imageWithAltField(
      'fieldOpsImage',
      'Field Ops Showcase Image',
      'Displayed in the bottom banner.',
      false,
    ),
    defineField({
      name: 'hiddenSections',
      title: 'Section Visibility Controls',
      type: 'object',
      fields: [
        defineField({
          name: 'foundation',
          title: 'Hide Foundation Card',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'industries',
          title: 'Hide Industries Showcase',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'fieldOps',
          title: 'Hide Field Ops Banner',
          type: 'boolean',
          initialValue: false,
        }),
      ],
    }),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const industriesPageSchema = defineType({
  name: 'industriesPage',
  title: 'Industries Hub Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'cardCtaLabel', title: 'Industry Card CTA Label', type: 'string'}),
    defineField({name: 'emptyStateMessage', title: 'Empty State Message', type: 'string'}),
    defineField({name: 'detailBackLabel', title: 'Detail Back Link Label', type: 'string'}),
    defineField({name: 'detailNotFoundTitle', title: 'Not Found Title', type: 'string'}),
    defineField({
      name: 'detailNotFoundDescription',
      title: 'Not Found Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'detailPrimaryCtaLabel', title: 'Detail Primary CTA Label', type: 'string'}),
    linkField('detailPrimaryCtaTo', 'Detail Primary CTA Destination'),
    defineField({
      name: 'detailSecondaryCtaLabel',
      title: 'Detail Secondary CTA Label',
      type: 'string',
    }),
    linkField('detailSecondaryCtaTo', 'Detail Secondary CTA Destination'),
    defineField({name: 'detailAllSolutionsLabel', title: 'All Options Link Label', type: 'string'}),
    defineField({name: 'detailPricingLabel', title: 'View Pricing Link Label', type: 'string'}),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const integrationsPageSchema = defineType({
  name: 'integrationsPage',
  title: 'Integrations Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'searchPlaceholder', title: 'Search Placeholder', type: 'string'}),
    defineField({name: 'emptyStateMessage', title: 'Empty State Message', type: 'string'}),
    defineField({name: 'resetButtonLabel', title: 'Reset Filter Button Label', type: 'string'}),
    defineField({name: 'webhookSlaNote', title: 'Webhook / API SLA Note', type: 'string'}),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const pricingPageSchema = defineType({
  name: 'pricingPage',
  title: 'Pricing Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'monthlyLabel', title: 'Monthly Billing Toggle Label', type: 'string'}),
    defineField({name: 'annualLabel', title: 'Annual Billing Toggle Label', type: 'string'}),
    defineField({name: 'comparisonTitle', title: 'Comparison Table Title', type: 'string'}),
    defineField({name: 'comparisonSubtitle', title: 'Comparison Table Subtitle', type: 'string'}),
    defineField({name: 'capabilityColumnLabel', title: 'Capability Column Header', type: 'string'}),
    defineField({name: 'starterColumnLabel', title: 'Starter Column Header', type: 'string'}),
    defineField({name: 'growthColumnLabel', title: 'Growth Column Header', type: 'string'}),
    defineField({name: 'enterpriseColumnLabel', title: 'Enterprise Column Header', type: 'string'}),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const erpPageSchema = defineType({
  name: 'erpPage',
  title: 'Core Ledger (ERP) Page',
  type: 'document',
  fields: [
    defineField({name: 'eyebrow', title: 'Page Eyebrow', type: 'string'}),
    defineField({name: 'headline', title: 'Page Headline', type: 'string'}),
    defineField({name: 'description', title: 'Page Description', type: 'text', rows: 2}),
    defineField({name: 'openPosCtaLabel', title: 'Open POS Link Label', type: 'string'}),
    linkField('openPosCtaTo', 'Open POS Link Destination'),
    defineField({name: 'branchesHeading', title: 'Branches Section Heading', type: 'string'}),
    defineField({name: 'transfersHeading', title: 'Transfers Section Heading', type: 'string'}),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const posPageSchema = defineType({
  name: 'posPage',
  title: 'Scace POS Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'primaryCtaLabel', title: 'Primary CTA Label', type: 'string'}),
    linkField('primaryCtaTo', 'Primary CTA Destination'),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    linkField('secondaryCtaTo', 'Secondary CTA Destination'),
    defineField({
      name: 'trustItems',
      title: 'Hero Trust Bullets',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'benchmarkLabel', title: 'Benchmark Overlay Label', type: 'string'}),
    defineField({name: 'benchmarkHeadline', title: 'Benchmark Overlay Headline', type: 'string'}),
    defineField({name: 'benchmarkSubtext', title: 'Benchmark Overlay Subtext', type: 'string'}),
    defineField({name: 'sandboxEyebrow', title: 'Sandbox Eyebrow', type: 'string'}),
    defineField({name: 'sandboxHeadline', title: 'Sandbox Headline', type: 'string'}),
    defineField({name: 'sandboxDescription', title: 'Sandbox Description', type: 'text', rows: 2}),
    defineField({name: 'capabilitiesEyebrow', title: 'Capabilities Eyebrow', type: 'string'}),
    defineField({name: 'capabilitiesHeadline', title: 'Capabilities Headline', type: 'string'}),
    pillarArrayField('capabilities', 'POS Capability Cards'),
    defineField({name: 'downloadsEyebrow', title: 'Downloads Section Eyebrow', type: 'string'}),
    defineField({name: 'downloadsHeadline', title: 'Downloads Section Headline', type: 'string'}),
    defineField({
      name: 'downloadsDescription',
      title: 'Downloads Section Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'quoteText', title: 'Customer Quote', type: 'text', rows: 3}),
    defineField({name: 'quoteAuthor', title: 'Quote Author', type: 'string'}),
    defineField({name: 'quoteRole', title: 'Quote Author Role', type: 'string'}),
    imageWithAltField('quoteAvatar', 'Quote Author Portrait', 'Portrait photo.', false),
    imageWithAltField('showcaseImage', 'Hero Showcase Image', 'POS counter image.', false),
    defineField({name: 'ctaEyebrow', title: 'Bottom CTA Eyebrow', type: 'string'}),
    defineField({name: 'ctaHeadline', title: 'Bottom CTA Headline', type: 'string'}),
    defineField({name: 'ctaDescription', title: 'Bottom CTA Description', type: 'text', rows: 2}),
    defineField({name: 'ctaPrimaryLabel', title: 'Bottom Primary CTA Label', type: 'string'}),
    linkField('ctaPrimaryTo', 'Bottom Primary CTA Destination'),
    defineField({name: 'ctaSecondaryLabel', title: 'Bottom Secondary CTA Label', type: 'string'}),
    linkField('ctaSecondaryTo', 'Bottom Secondary CTA Destination'),
    defineField({
      name: 'hiddenSections',
      title: 'Section Visibility Controls',
      type: 'object',
      fields: [
        defineField({
          name: 'sandbox',
          title: 'Hide Counter Sandbox',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'capabilities',
          title: 'Hide Capabilities Grid',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'downloads',
          title: 'Hide Installer Downloads',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'quote',
          title: 'Hide Quote Block',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({name: 'cta', title: 'Hide Bottom CTA', type: 'boolean', initialValue: false}),
      ],
    }),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const productionPageSchema = defineType({
  name: 'productionPage',
  title: 'Scace Production Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'primaryCtaLabel', title: 'Primary CTA Label', type: 'string'}),
    linkField('primaryCtaTo', 'Primary CTA Destination'),
    defineField({name: 'secondaryCtaLabel', title: 'Secondary CTA Label', type: 'string'}),
    linkField('secondaryCtaTo', 'Secondary CTA Destination'),
    defineField({
      name: 'trustItems',
      title: 'Hero Trust Bullets',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'benchmarkLabel', title: 'Benchmark Card Label', type: 'string'}),
    defineField({name: 'benchmarkHeadline', title: 'Benchmark Card Headline', type: 'string'}),
    defineField({name: 'benchmarkSubtext', title: 'Benchmark Card Subtext', type: 'string'}),
    defineField({name: 'workbenchEyebrow', title: 'Workbench Eyebrow', type: 'string'}),
    defineField({name: 'workbenchHeadline', title: 'Workbench Headline', type: 'string'}),
    defineField({
      name: 'workbenchDescription',
      title: 'Workbench Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'pillarsEyebrow', title: 'Pillars Eyebrow', type: 'string'}),
    defineField({name: 'pillarsHeadline', title: 'Pillars Headline', type: 'string'}),
    pillarArrayField('pillars', 'Production Pillars'),
    defineField({name: 'quoteText', title: 'Customer Quote', type: 'text', rows: 3}),
    defineField({name: 'quoteAuthor', title: 'Quote Author', type: 'string'}),
    defineField({name: 'quoteRole', title: 'Quote Author Role', type: 'string'}),
    imageWithAltField('quoteAvatar', 'Quote Author Portrait', 'Portrait photo.', false),
    defineField({name: 'ctaEyebrow', title: 'Bottom CTA Eyebrow', type: 'string'}),
    defineField({name: 'ctaHeadline', title: 'Bottom CTA Headline', type: 'string'}),
    defineField({name: 'ctaDescription', title: 'Bottom CTA Description', type: 'text', rows: 2}),
    defineField({name: 'ctaPrimaryLabel', title: 'Bottom Primary CTA Label', type: 'string'}),
    linkField('ctaPrimaryTo', 'Bottom Primary CTA Destination'),
    defineField({name: 'ctaSecondaryLabel', title: 'Bottom Secondary CTA Label', type: 'string'}),
    linkField('ctaSecondaryTo', 'Bottom Secondary CTA Destination'),
    defineField({
      name: 'hiddenSections',
      title: 'Section Visibility Controls',
      type: 'object',
      fields: [
        defineField({
          name: 'workbench',
          title: 'Hide Floor Workbench',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'pillars',
          title: 'Hide Pillars Grid',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'quote',
          title: 'Hide Quote Block',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({name: 'cta', title: 'Hide Bottom CTA', type: 'boolean', initialValue: false}),
      ],
    }),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const blogsPageSchema = defineType({
  name: 'blogsPage',
  title: 'Blog Index & Labels',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'searchPlaceholder', title: 'Search Placeholder', type: 'string'}),
    defineField({name: 'emptyStateMessage', title: 'Empty State Message', type: 'string'}),
    defineField({name: 'resetButtonLabel', title: 'Reset Button Label', type: 'string'}),
    defineField({name: 'ctaEyebrow', title: 'Bottom CTA Eyebrow', type: 'string'}),
    defineField({name: 'ctaHeadline', title: 'Bottom CTA Headline', type: 'string'}),
    defineField({name: 'ctaDescription', title: 'Bottom CTA Description', type: 'text', rows: 2}),
    defineField({name: 'ctaPrimaryLabel', title: 'Bottom Primary CTA Label', type: 'string'}),
    linkField('ctaPrimaryTo', 'Bottom Primary CTA Destination'),
    defineField({name: 'ctaSecondaryLabel', title: 'Bottom Secondary CTA Label', type: 'string'}),
    linkField('ctaSecondaryTo', 'Bottom Secondary CTA Destination'),
    defineField({name: 'detailBackLabel', title: 'Article Back Link Label', type: 'string'}),
    defineField({name: 'detailNotFoundEyebrow', title: 'Not Found Eyebrow', type: 'string'}),
    defineField({name: 'detailNotFoundTitle', title: 'Not Found Title', type: 'string'}),
    defineField({
      name: 'detailNotFoundDescription',
      title: 'Not Found Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'detailTakeawaysLabel', title: 'Key Takeaways Heading', type: 'string'}),
    defineField({name: 'detailContinueLabel', title: 'Continue Reading Heading', type: 'string'}),
    defineField({name: 'detailViewAllLabel', title: 'View All Articles Label', type: 'string'}),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const demoPageSchema = defineType({
  name: 'demoPage',
  title: 'Demo Booking Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'agendaHeading', title: 'Agenda Heading', type: 'string'}),
    defineField({
      name: 'agendaBullets',
      title: 'Agenda Bullet Points',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'contactName', title: 'Contact Card Name', type: 'string'}),
    defineField({name: 'contactRole', title: 'Contact Card Role', type: 'string'}),
    imageWithAltField('contactAvatar', 'Contact Card Avatar', 'Portrait photo.', false),
    defineField({name: 'formHeading', title: 'Form Heading', type: 'string'}),
    defineField({name: 'formSubheading', title: 'Form Subheading', type: 'string'}),
    defineField({
      name: 'moduleOptions',
      title: 'Module Checkboxes',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'industryOptions',
      title: 'Industry Dropdown Options',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'branchCountOptions',
      title: 'Branch Count Options',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'submitButtonLabel', title: 'Submit Button Label', type: 'string'}),
    defineField({name: 'successTitle', title: 'Success Title', type: 'string'}),
    defineField({name: 'successMessage', title: 'Success Message', type: 'text', rows: 2}),
    defineField({name: 'errorMessage', title: 'Submission Error Message', type: 'text', rows: 2}),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const downloadsPageSchema = defineType({
  name: 'downloadsPage',
  title: 'Downloads Page',
  type: 'document',
  fields: [
    defineField({name: 'heroEyebrow', title: 'Hero Eyebrow', type: 'string'}),
    defineField({name: 'heroHeadlinePrefix', title: 'Hero Headline Prefix', type: 'string'}),
    defineField({name: 'heroHeadlineAccent', title: 'Hero Headline Accent', type: 'string'}),
    defineField({name: 'heroHeadlineSuffix', title: 'Hero Headline Suffix', type: 'string'}),
    defineField({name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3}),
    defineField({name: 'androidCardTitle', title: 'Android App Card Title', type: 'string'}),
    defineField({
      name: 'androidCardDescription',
      title: 'Android App Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'posCardTitle', title: 'POS Desktop Card Title', type: 'string'}),
    defineField({
      name: 'posCardDescription',
      title: 'POS Desktop Card Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'verifyHeading', title: 'SHA-256 Verification Heading', type: 'string'}),
    defineField({
      name: 'verifyDescription',
      title: 'SHA-256 Verification Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'recentTagsHeading', title: 'Recent Tags Heading', type: 'string'}),
    defineField({
      name: 'recentTagsDescription',
      title: 'Recent Tags Description',
      type: 'text',
      rows: 2,
    }),
    defineField({name: 'bottomCtaLabel', title: 'Bottom CTA Label', type: 'string'}),
    linkField('bottomCtaTo', 'Bottom CTA Destination'),
    defineField({name: 'seo', title: 'SEO & OpenGraph Settings', type: 'seoMetadata'}),
  ],
});

export const sanitySchemaTypes = [
  seoMetadataSchema,
  siteSettingsSchema,
  pageSeoSchema,
  homePageSchema,
  workforcePageSchema,
  solutionsPageSchema,
  industriesPageSchema,
  integrationsPageSchema,
  pricingPageSchema,
  erpPageSchema,
  posPageSchema,
  productionPageSchema,
  blogsPageSchema,
  demoPageSchema,
  downloadsPageSchema,
  solutionModuleSchema,
  industryPageSchema,
  integrationItemSchema,
  pricingTierSchema,
  pricingComparisonRowSchema,
  testimonialSchema,
  demoLeadSchema,
  blogPostSchema,
];
