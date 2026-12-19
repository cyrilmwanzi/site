import {visionTool} from '@sanity/vision';
import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {sanityEnv} from './src/sanity/env';
import {sanitySchemaTypes} from './src/sanity/schemas';

const singletonActions = new Set(['publish', 'discardChanges', 'restore']);

export const SINGLETON_TYPES = new Set([
  'siteSettings',
  'homePage',
  'workforcePage',
  'solutionsPage',
  'industriesPage',
  'integrationsPage',
  'pricingPage',
  'erpPage',
  'posPage',
  'productionPage',
  'blogsPage',
  'demoPage',
  'downloadsPage',
]);

export function createSanityStudioConfig() {
  return defineConfig({
    name: 'scace-studio',
    title: 'Scace Operations CMS',
    projectId: sanityEnv.projectId || 'scace-demo',
    dataset: sanityEnv.dataset,
    basePath: '/studio',
    plugins: [
      structureTool({
        structure: (S) =>
          S.list()
            .title('Scace Content Management')
            .items([
              S.listItem()
                .title('Site')
                .child(
                  S.list()
                    .title('Site Settings')
                    .items([
                      S.listItem()
                        .title('Site Settings')
                        .id('siteSettings')
                        .child(
                          S.document()
                            .schemaType('siteSettings')
                            .documentId('siteSettings')
                            .title('Site Settings'),
                        ),
                    ]),
                ),
              S.listItem()
                .title('Pages')
                .child(
                  S.list()
                    .title('Page Content')
                    .items([
                      S.listItem()
                        .title('Home Page')
                        .id('homePage')
                        .child(
                          S.document()
                            .schemaType('homePage')
                            .documentId('homePage')
                            .title('Home Page'),
                        ),
                      S.listItem()
                        .title('Solutions Page')
                        .id('solutionsPage')
                        .child(
                          S.document()
                            .schemaType('solutionsPage')
                            .documentId('solutionsPage')
                            .title('Solutions Page'),
                        ),
                      S.listItem()
                        .title('Industries Hub Page')
                        .id('industriesPage')
                        .child(
                          S.document()
                            .schemaType('industriesPage')
                            .documentId('industriesPage')
                            .title('Industries Hub Page'),
                        ),
                      S.listItem()
                        .title('Integrations Page')
                        .id('integrationsPage')
                        .child(
                          S.document()
                            .schemaType('integrationsPage')
                            .documentId('integrationsPage')
                            .title('Integrations Page'),
                        ),
                      S.listItem()
                        .title('Pricing Page')
                        .id('pricingPage')
                        .child(
                          S.document()
                            .schemaType('pricingPage')
                            .documentId('pricingPage')
                            .title('Pricing Page'),
                        ),
                      S.listItem()
                        .title('Core Ledger (ERP) Page')
                        .id('erpPage')
                        .child(
                          S.document()
                            .schemaType('erpPage')
                            .documentId('erpPage')
                            .title('Core Ledger (ERP) Page'),
                        ),
                      S.listItem()
                        .title('Scace POS Page')
                        .id('posPage')
                        .child(
                          S.document()
                            .schemaType('posPage')
                            .documentId('posPage')
                            .title('Scace POS Page'),
                        ),
                      S.listItem()
                        .title('Scace Production Page')
                        .id('productionPage')
                        .child(
                          S.document()
                            .schemaType('productionPage')
                            .documentId('productionPage')
                            .title('Scace Production Page'),
                        ),
                      S.listItem()
                        .title('Workforce Android Page')
                        .id('workforcePage')
                        .child(
                          S.document()
                            .schemaType('workforcePage')
                            .documentId('workforcePage')
                            .title('Workforce Android Page'),
                        ),
                      S.listItem()
                        .title('Blog Index & Labels')
                        .id('blogsPage')
                        .child(
                          S.document()
                            .schemaType('blogsPage')
                            .documentId('blogsPage')
                            .title('Blog Index & Labels'),
                        ),
                      S.listItem()
                        .title('Demo Booking Page')
                        .id('demoPage')
                        .child(
                          S.document()
                            .schemaType('demoPage')
                            .documentId('demoPage')
                            .title('Demo Booking Page'),
                        ),
                      S.listItem()
                        .title('Downloads Page')
                        .id('downloadsPage')
                        .child(
                          S.document()
                            .schemaType('downloadsPage')
                            .documentId('downloadsPage')
                            .title('Downloads Page'),
                        ),
                      S.divider(),
                      S.documentTypeListItem('testimonial').title('Testimonials'),
                    ]),
                ),
              S.divider(),
              S.documentTypeListItem('solutionModule').title('Solutions'),
              S.documentTypeListItem('industryPage').title('Industries'),
              S.documentTypeListItem('integrationItem').title('Integrations'),
              S.listItem()
                .title('Pricing')
                .child(
                  S.list()
                    .title('Pricing')
                    .items([
                      S.documentTypeListItem('pricingTier').title('Pricing Tiers'),
                      S.documentTypeListItem('pricingComparisonRow').title('Comparison Rows'),
                    ]),
                ),
              S.documentTypeListItem('blogPost').title('Blog'),
              S.divider(),
              S.documentTypeListItem('pageSeo').title('SEO'),
              S.documentTypeListItem('demoLead').title('Demo requests'),
            ]),
      }),
      visionTool({defaultApiVersion: sanityEnv.apiVersion}),
    ],
    schema: {
      types: sanitySchemaTypes,
      // Prevent editors from creating duplicate instances of singleton documents
      templates: (templates) =>
        templates.filter(({schemaType}) => !SINGLETON_TYPES.has(schemaType)),
    },
    document: {
      // Allow publish, discardChanges, and restore on singletons; block delete/duplicate
      actions: (input, context) =>
        SINGLETON_TYPES.has(context.schemaType)
          ? input.filter(({action}) => action && singletonActions.has(action))
          : input,
    },
  });
}

export default createSanityStudioConfig();
