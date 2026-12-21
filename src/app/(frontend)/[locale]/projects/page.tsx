import type { Metadata } from 'next/types'

import configPromise from '@payload-config'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import { CollectionArchive } from '@/components/CollectionArchive'
import { defaultLocale, isLocale, locales, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { siteName } from '@/utilities/siteConfig'

export const revalidate = 600

type Args = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale } = await paramsPromise
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const payload = await getPayload({ config: configPromise })

  const projects = await payload.find({
    collection: 'projects',
    depth: 1,
    limit: 100,
    locale,
    fallbackLocale: defaultLocale,
    overrideAccess: false,
    sort: ['-featured', '-publishedAt'],
    select: {
      title: true,
      slug: true,
      summary: true,
      heroImage: true,
      categories: true,
      meta: true,
    },
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>{dict.projects}</h1>
        </div>
      </div>

      {projects.docs.length > 0 ? (
        <CollectionArchive posts={projects.docs} relationTo="projects" />
      ) : (
        <div className="container">{dict.noProjectsYet}</div>
      )}
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale } = await paramsPromise
  const safeLocale: Locale = isLocale(locale) ? locale : defaultLocale

  return { title: `${getDictionary(safeLocale).projects} | ${siteName}` }
}
