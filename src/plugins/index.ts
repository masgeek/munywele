import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { APIError, Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Page, Post, Project, Service } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { siteName } from '@/utilities/siteConfig'
import { verifyTurnstile } from '@/utilities/turnstile'

const generateTitle: GenerateTitle<Post | Page | Project | Service> = ({ doc }) => {
  return doc?.title ? `${doc.title} | ${siteName}` : siteName
}

const urlPrefixes: Record<string, string> = {
  posts: '/posts',
  projects: '/projects',
  services: '/services',
}

const generateURL: GenerateURL<Post | Page | Project | Service> = ({ doc, collectionConfig, locale }) => {
  const url = getServerSideURL()
  const prefix = (collectionConfig && urlPrefixes[collectionConfig.slug]) || ''

  return doc?.slug ? `${url}/${locale || 'en'}${prefix}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts', 'projects', 'services'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      hooks: {
        // Public submissions must carry a valid Cloudflare Turnstile token.
        beforeOperation: [
          async ({ args, operation, req }) => {
            if (operation !== 'create' || req.user) return args
            const ok = await verifyTurnstile(
              req.headers.get('x-turnstile-token'),
              req.headers.get('cf-connecting-ip'),
            )
            if (!ok) throw new APIError('Spam check failed.', 400)
            return args
          },
        ],
      },
    },
    formOverrides: {
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          // Form copy is translated per language; the English text is the fallback.
          if (
            'name' in field &&
            ['title', 'fields', 'submitButtonLabel', 'confirmationMessage'].includes(field.name)
          ) {
            field = { ...field, localized: true } as typeof field
          }
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  searchPlugin({
    collections: ['posts', 'projects', 'services'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
]
