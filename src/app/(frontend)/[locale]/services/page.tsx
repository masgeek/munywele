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

  const services = await payload.find({
    collection: 'services',
    depth: 1,
    limit: 100,
    locale,
    fallbackLocale: defaultLocale,
    overrideAccess: false,
    sort: 'order',
    select: {
      title: true,
      slug: true,
      summary: true,
      heroImage: true,
      meta: true,
    },
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>{dict.services}</h1>
        </div>
      </div>

      {services.docs.length > 0 ? (
        <CollectionArchive posts={services.docs} relationTo="services" />
      ) : (
        <div className="container">{dict.noServicesYet}</div>
      )}
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale } = await paramsPromise
  const safeLocale: Locale = isLocale(locale) ? locale : defaultLocale

  return { title: `${getDictionary(safeLocale).services} | ${siteName}` }
}
