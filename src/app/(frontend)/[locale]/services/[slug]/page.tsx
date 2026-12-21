import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { CollectionArchive } from '@/components/CollectionArchive'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { defaultLocale, isLocale, localizePath, locales, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { JsonLd } from '@/components/JsonLd'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { siteName } from '@/utilities/siteConfig'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const services = await payload.find({
    collection: 'services',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })

  return locales.flatMap((locale) => services.docs.map(({ slug }) => ({ locale, slug })))
}

type Args = {
  params: Promise<{ locale: string; slug?: string }>
}

export default async function ServicePage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = '' } = await paramsPromise
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)

  const decodedSlug = decodeURIComponent(slug)
  const url = '/services/' + decodedSlug
  const service = await queryServiceBySlug({ locale, slug: decodedSlug })

  if (!service) return <PayloadRedirects locale={locale} url={url} />

  const relatedProjects = (service.projects?.docs ?? []).filter(
    (project) => typeof project === 'object',
  )

  return (
    <article className="pt-24 pb-24">
      <PayloadRedirects disableNotFound locale={locale} url={url} />
      {draft && <LivePreviewListener />}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.summary,
          url: `${getServerSideURL()}${localizePath(locale, url)}`,
          inLanguage: locale,
          provider: { '@type': 'ProfessionalService', name: siteName, url: getServerSideURL() },
          areaServed: 'KE',
        }}
      />

      <header className="container mb-12">
        <div className="max-w-[48rem]">
          <h1 className="text-3xl md:text-5xl mb-6">{service.title}</h1>
          <p className="text-lg">{service.summary}</p>
        </div>
      </header>

      {service.heroImage && typeof service.heroImage === 'object' && (
        <div className="container mb-12">
          <Media imgClassName="rounded-lg w-full" priority resource={service.heroImage} />
        </div>
      )}

      {service.content && (
        <div className="container mb-12">
          <RichText className="max-w-[48rem] mx-auto" data={service.content} enableGutter={false} />
        </div>
      )}

      {service.offerings && service.offerings.length > 0 && (
        <section className="container mb-16">
          <h2 className="text-2xl mb-6">{dict.whatIsIncluded}</h2>
          <ul className="grid gap-6 sm:grid-cols-2">
            {service.offerings.map((offering) => (
              <li className="border border-border rounded-lg p-6 bg-card" key={offering.id}>
                <h3 className="text-lg font-semibold mb-2">{offering.title}</h3>
                {offering.description && <p>{offering.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {relatedProjects.length > 0 && (
        <section className="mb-16">
          <div className="container mb-6">
            <h2 className="text-2xl">{dict.relatedWork}</h2>
          </div>
          <CollectionArchive posts={relatedProjects} relationTo="projects" />
        </section>
      )}

      <div className="container">
        <Link className="underline" href={localizePath(locale, '/services')}>
          ← {dict.allServices}
        </Link>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug = '' } = await paramsPromise
  const safeLocale: Locale = isLocale(locale) ? locale : defaultLocale
  const decodedSlug = decodeURIComponent(slug)
  const service = await queryServiceBySlug({ locale: safeLocale, slug: decodedSlug })

  return generateMeta({
    doc: service
      ? { ...service, meta: { ...service.meta, description: service.meta?.description || service.summary } }
      : null,
    locale: safeLocale,
    path: '/services/' + decodedSlug,
  })
}

const queryServiceBySlug = cache(async ({ locale, slug }: { locale: Locale; slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'services',
    // depth 2 populates the hero image of each joined project card
    depth: 2,
    draft,
    limit: 1,
    locale,
    fallbackLocale: defaultLocale,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
