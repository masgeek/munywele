import { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import { defaultLocale, isLocale, localizePath } from '@/i18n/config'
import { collectionPrefix } from '@/utilities/collectionPaths'
import { PayloadRequest, CollectionSlug } from 'payload'

type Props = {
  collection: keyof typeof collectionPrefix & CollectionSlug
  /** Locale code of the document being previewed. */
  locale?: null | string
  slug: string
  req: PayloadRequest
}

export const generatePreviewPath = ({ collection, locale, slug }: Props) => {
  if (slug === undefined || slug === null) {
    return null
  }

  // Encode to support slugs with special characters
  const encodedSlug = encodeURIComponent(slug)
  const safeLocale = isLocale(locale) ? locale : defaultLocale

  const encodedParams = new URLSearchParams({
    path: localizePath(safeLocale, `${collectionPrefix[collection]}/${encodedSlug}`),
    previewSecret: process.env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  const url = `/next/preview?${encodedParams.toString()}`

  return url
}
