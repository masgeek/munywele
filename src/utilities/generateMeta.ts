import type { Metadata } from 'next'

import type { Media, Page, Post, Project, Service, Config } from '../payload-types'

import { localizePath, locales, type Locale } from '@/i18n/config'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'
import { siteName } from './siteConfig'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | Partial<Project> | Partial<Service> | null
  locale: Locale
  /** Public path without locale prefix, e.g. `/projects/my-project`. */
  path: string
}): Promise<Metadata> => {
  const { doc, locale, path } = args
  const serverUrl = getServerSideURL()

  const ogImage = getImageURL(doc?.meta?.image)

  const title = doc?.meta?.title ? `${doc.meta.title} | ${siteName}` : siteName

  const languages = Object.fromEntries(
    locales.map((code) => [code, serverUrl + localizePath(code, path)]),
  )

  return {
    alternates: {
      canonical: serverUrl + localizePath(locale, path),
      languages: { ...languages, 'x-default': serverUrl + localizePath('en', path) },
    },
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      locale,
      title,
      url: serverUrl + localizePath(locale, path),
    }),
    title,
  }
}
