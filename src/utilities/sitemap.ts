import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { localizePath, locales } from '@/i18n/config'
import { getServerSideURL } from '@/utilities/getURL'

type Entry = {
  alternateRefs: { href: string; hreflang: string }[]
  lastmod: string
  loc: string
}

/** One sitemap entry per language, each pointing at its translations. */
export const localizedEntries = (path: string, lastmod: string): Entry[] => {
  const site = getServerSideURL()
  const alternateRefs = locales.map((locale) => ({
    href: site + localizePath(locale, path),
    hreflang: locale,
  }))

  return locales.map((locale) => ({
    alternateRefs,
    lastmod,
    loc: site + localizePath(locale, path),
  }))
}

type Args = {
  collection: 'pages' | 'posts' | 'projects' | 'services'
  /** Public path prefix of the collection, e.g. `/projects`. */
  prefix: string
  /** Fixed paths always included (listing pages). */
  staticPaths?: string[]
  tag: string
}

export const createCollectionSitemap = ({ collection, prefix, staticPaths = [], tag }: Args) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config })

      const results = await payload.find({
        collection,
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: {
          _status: {
            equals: 'published',
          },
        },
        select: {
          slug: true,
          updatedAt: true,
        },
      })

      const now = new Date().toISOString()

      const fixed = staticPaths.flatMap((path) => localizedEntries(path, now))

      const docs = (results.docs ?? [])
        .filter((doc) => Boolean(doc?.slug))
        .flatMap((doc) => {
          const path = collection === 'pages' && doc.slug === 'home' ? '/' : `${prefix}/${doc.slug}`
          return localizedEntries(path, doc.updatedAt || now)
        })

      return [...fixed, ...docs]
    },
    [tag],
    { tags: [tag] },
  )
