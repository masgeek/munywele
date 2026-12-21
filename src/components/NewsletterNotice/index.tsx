'use client'

import { useSearchParams } from 'next/navigation'
import React, { Suspense } from 'react'

import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/providers/Locale'

const Notice: React.FC = () => {
  const flag = useSearchParams().get('newsletter')
  const dict = getDictionary(useLocale())
  const message =
    flag === 'confirmed'
      ? dict.newsletterConfirmed
      : flag === 'unsubscribed'
        ? dict.newsletterUnsubscribed
        : flag === 'invalid'
          ? dict.newsletterInvalid
          : null
  if (!message) return null
  return (
    <p role="status" className="bg-accent px-4 py-3 text-center text-sm text-accent-foreground">
      {message}
    </p>
  )
}

/** Shows the result of a newsletter confirm/unsubscribe link (?newsletter=...). */
export const NewsletterNotice: React.FC = () => (
  <Suspense fallback={null}>
    <Notice />
  </Suspense>
)
