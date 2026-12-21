import type React from 'react'

import { localizePath, type Locale } from '@/i18n/config'
import { docPath } from '@/utilities/collectionPaths'
import { getCachedDocument } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { notFound, redirect } from 'next/navigation'

interface Props {
  disableNotFound?: boolean
  locale: Locale
  /** Path without the locale prefix, e.g. `/posts/my-post`. */
  url: string
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, locale, url }) => {
  const redirects = await getCachedRedirects()()

  const redirectItem = redirects.find((redirect) => redirect.from === url)

  if (redirectItem) {
    if (redirectItem.to?.url) {
      redirect(localizePath(locale, redirectItem.to.url))
    }

    const reference = redirectItem.to?.reference
    let slug: null | string | undefined

    if (typeof reference?.value === 'string' || typeof reference?.value === 'number') {
      const document = (await getCachedDocument(reference.relationTo, String(reference.value), locale)()) as
        | { slug?: null | string }
        | undefined
      slug = document?.slug
    } else {
      slug = reference?.value?.slug
    }

    if (reference && slug) redirect(localizePath(locale, docPath(reference.relationTo, slug)))
  }

  if (disableNotFound) return null

  notFound()
}
