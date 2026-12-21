import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { defaultLocale, isLocale, localizePath, locales, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { generateMeta } from '@/utilities/generateMeta'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const projects = await payload.find({
    collection: 'projects',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })

  return locales.flatMap((locale) => projects.docs.map(({ slug }) => ({ locale, slug })))
}

type Args = {
  params: Promise<{ locale: string; slug?: string }>
}

const formatMonth = (value: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'sw' ? 'sw-KE' : 'en-GB', {
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(new Date(value))

export default async function ProjectPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = '' } = await paramsPromise
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)

  const decodedSlug = decodeURIComponent(slug)
  const url = '/projects/' + decodedSlug
  const project = await queryProjectBySlug({ locale, slug: decodedSlug })

  if (!project) return <PayloadRedirects locale={locale} url={url} />

  const services = (project.services ?? []).filter((service) => typeof service === 'object')
  const categories = (project.categories ?? []).filter((category) => typeof category === 'object')
  const gallery = (project.gallery ?? []).filter((item) => typeof item.image === 'object')
  const testimonial = project.testimonial
  const clientName = project.client || (project.clientConfidential ? dict.confidentialClient : null)

  const period = project.startDate
    ? `${formatMonth(project.startDate, locale)} – ${
        project.endDate ? formatMonth(project.endDate, locale) : dict.present
      }`
    : null

  return (
    <article className="pt-24 pb-24">
      <PayloadRedirects disableNotFound locale={locale} url={url} />
      {draft && <LivePreviewListener />}

      <header className="container mb-12">
        <div className="max-w-[48rem]">
          {categories.length > 0 && (
            <p className="uppercase text-sm mb-4">
              {categories.map((category) => category.title).join(', ')}
            </p>
          )}
          <h1 className="text-3xl md:text-5xl mb-6">{project.title}</h1>
          <p className="text-lg">{project.summary}</p>
        </div>
      </header>

      {project.heroImage && typeof project.heroImage === 'object' && (
        <div className="container mb-12">
          <Media imgClassName="rounded-lg w-full" priority resource={project.heroImage} />
        </div>
      )}

      <div className="container mb-16">
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 border-y border-border py-6">
          {clientName && (
            <div>
              <dt className="text-sm opacity-70">{dict.client}</dt>
              <dd>{clientName}</dd>
            </div>
          )}
          {project.location && (
            <div>
              <dt className="text-sm opacity-70">{dict.location}</dt>
              <dd>{project.location}</dd>
            </div>
          )}
          {period && (
            <div>
              <dt className="text-sm opacity-70">{dict.period}</dt>
              <dd>{period}</dd>
            </div>
          )}
          {services.length > 0 && (
            <div>
              <dt className="text-sm opacity-70">{dict.servicesDelivered}</dt>
              <dd className="flex flex-col">
                {services.map((service) => (
                  <Link
                    className="underline"
                    href={localizePath(locale, `/services/${service.slug}`)}
                    key={service.id}
                  >
                    {service.title}
                  </Link>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {project.results && project.results.length > 0 && (
        <section className="container mb-16">
          <h2 className="text-2xl mb-6">{dict.keyResults}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {project.results.map((result) => (
              <li className="border border-border rounded-lg p-6 bg-card" key={result.id}>
                <p className="text-4xl font-semibold mb-2">{result.value}</p>
                <p>{result.label}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(
        [
          ['challenge', dict.challenge],
          ['approach', dict.approach],
          ['outcome', dict.outcome],
        ] as const
      ).map(([field, heading]) => {
        const content = project[field]
        if (!content) return null

        return (
          <section className="container mb-12" key={field}>
            <h2 className="max-w-[48rem] mx-auto text-2xl mb-4">{heading}</h2>
            <RichText className="max-w-[48rem] mx-auto" data={content} enableGutter={false} />
          </section>
        )
      })}

      {testimonial?.quote && (
        <section className="container mb-16">
          <figure className="max-w-[48rem] mx-auto border-l-4 border-border pl-6">
            <blockquote className="text-xl italic mb-4">“{testimonial.quote}”</blockquote>
            {(testimonial.author || testimonial.role) && (
              <figcaption className="text-sm">
                {[testimonial.author, testimonial.role].filter(Boolean).join(', ')}
              </figcaption>
            )}
          </figure>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="container mb-16">
          <h2 className="text-2xl mb-6">{dict.gallery}</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {gallery.map((item) => (
              <figure key={item.id}>
                <Media imgClassName="rounded-lg w-full" resource={item.image} size="50vw" />
                {item.caption && <figcaption className="mt-2 text-sm">{item.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {project.projectUrl && (
        <div className="container mb-8">
          <a
            className="underline"
            href={project.projectUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            {dict.visitProject}
          </a>
        </div>
      )}

      <div className="container">
        <Link className="underline" href={localizePath(locale, '/projects')}>
          ← {dict.allProjects}
        </Link>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug = '' } = await paramsPromise
  const safeLocale: Locale = isLocale(locale) ? locale : defaultLocale
  const decodedSlug = decodeURIComponent(slug)
  const project = await queryProjectBySlug({ locale: safeLocale, slug: decodedSlug })

  return generateMeta({
    doc: project
      ? { ...project, meta: { ...project.meta, description: project.meta?.description || project.summary } }
      : null,
    locale: safeLocale,
    path: '/projects/' + decodedSlug,
  })
}

const queryProjectBySlug = cache(async ({ locale, slug }: { locale: Locale; slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'projects',
    depth: 1,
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
