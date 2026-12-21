import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { slugField } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { createRevalidateHooks } from '../../hooks/revalidateContent'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'

const { afterChange, afterDelete } = createRevalidateHooks({
  prefix: '/projects',
  sitemapTag: 'projects-sitemap',
})

const caseStudyEditor = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures,
    HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

export const Projects: CollectionConfig<'projects'> = {
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    summary: true,
    heroImage: true,
    categories: true,
    clientConfidential: true,
    client: true,
    meta: {
      image: true,
      description: true,
    },
  },
  defaultSort: '-publishedAt',
  admin: {
    defaultColumns: ['title', 'client', 'featured', 'publishedAt', 'updatedAt'],
    livePreview: {
      url: ({ data, locale, req }) =>
        generatePreviewPath({ slug: data?.slug, collection: 'projects', locale: locale?.code, req }),
    },
    preview: (data, { locale, req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'projects', locale: locale, req }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'summary',
              type: 'textarea',
              localized: true,
              required: true,
              maxLength: 300,
              admin: {
                description: 'One or two sentences shown on portfolio cards (max 300 characters).',
              },
            },
            {
              name: 'gallery',
              type: 'array',
              labels: { singular: 'Image', plural: 'Gallery' },
              admin: { initCollapsed: true },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                { name: 'caption', type: 'text', localized: true },
              ],
            },
          ],
        },
        {
          label: 'Case study',
          fields: [
            { name: 'challenge', type: 'richText', localized: true, editor: caseStudyEditor },
            { name: 'approach', type: 'richText', localized: true, editor: caseStudyEditor },
            { name: 'outcome', type: 'richText', localized: true, editor: caseStudyEditor },
            {
              name: 'results',
              type: 'array',
              label: 'Key results',
              labels: { singular: 'Result', plural: 'Results' },
              maxRows: 6,
              admin: {
                initCollapsed: true,
                description: 'Headline figures, for example "40%" and "reduction in processing time".',
              },
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'text', localized: true, required: true },
              ],
            },
            {
              name: 'testimonial',
              type: 'group',
              fields: [
                { name: 'quote', type: 'textarea', localized: true },
                { name: 'author', type: 'text' },
                { name: 'role', type: 'text', localized: true },
              ],
            },
          ],
        },
        {
          label: 'Classification',
          fields: [
            {
              name: 'services',
              type: 'relationship',
              relationTo: 'services',
              hasMany: true,
              admin: { description: 'Services delivered on this project.' },
            },
            {
              name: 'categories',
              type: 'relationship',
              relationTo: 'categories',
              hasMany: true,
              admin: { description: 'Sectors or topics, shared with blog categories.' },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          localized: true,
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'client',
      type: 'text',
      access: {
        // The name is stripped from public API responses when the client is confidential.
        read: ({ doc, req }) => Boolean(req.user) || !doc?.clientConfidential,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'clientConfidential',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Hide the client name from the public site and API.',
      },
    },
    {
      name: 'location',
      type: 'text',
      localized: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'startDate',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' } },
    },
    {
      name: 'endDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' },
        description: 'Leave empty for ongoing work.',
      },
    },
    {
      name: 'projectUrl',
      type: 'text',
      label: 'Public link',
      admin: { position: 'sidebar', description: 'Optional link to the delivered work or a report.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show on the home page.' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [afterChange],
    afterDelete: [afterDelete],
  },
  versions: {
    drafts: {
      autosave: { interval: 100 },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
