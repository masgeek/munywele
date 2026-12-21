import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'

import { revalidateLocalized } from '@/utilities/revalidateLocalized'

type Args = {
  /** Public URL prefix of the collection, e.g. `/projects`. */
  prefix: string
  /** Cache tag used by the collection's sitemap route. */
  sitemapTag: string
}

type Revalidatable = { slug?: null | string; _status?: null | string }

/**
 * Builds the afterChange/afterDelete hooks that purge the Next.js cache for
 * a published collection document. Mirrors the Posts hooks of the template.
 * Locale-prefixed routes (/en, /sw) will need revalidating once they exist.
 */
export const createRevalidateHooks = ({ prefix, sitemapTag }: Args) => {
  const afterChange: CollectionAfterChangeHook = ({
    doc,
    previousDoc,
    req: { payload, context },
  }) => {
    if (context.disableRevalidate) return doc

    const current = doc as Revalidatable
    const previous = previousDoc as Revalidatable | undefined

    if (current._status === 'published') {
      const path = `${prefix}/${current.slug}`
      payload.logger.info(`Revalidating ${path}`)
      revalidateLocalized(path)
      revalidateTag(sitemapTag, 'max')
    }

    // Previously published and now unpublished, or slug changed: purge the old path
    if (
      previous?._status === 'published' &&
      (current._status !== 'published' || previous.slug !== current.slug)
    ) {
      const oldPath = `${prefix}/${previous.slug}`
      payload.logger.info(`Revalidating old path ${oldPath}`)
      revalidateLocalized(oldPath)
      revalidateTag(sitemapTag, 'max')
    }

    return doc
  }

  const afterDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
    if (!context.disableRevalidate) {
      revalidateLocalized(`${prefix}/${(doc as Revalidatable)?.slug}`)
      revalidateTag(sitemapTag, 'max')
    }
    return doc
  }

  return { afterChange, afterDelete }
}
