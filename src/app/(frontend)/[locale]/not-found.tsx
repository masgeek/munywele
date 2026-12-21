'use client'

import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/providers/Locale'

export default function NotFound() {
  const locale = useLocale()
  const dict = getDictionary(locale)

  return (
    <div className="container py-28">
      <div className="prose max-w-none">
        <h1 style={{ marginBottom: 0 }}>{dict.notFoundTitle}</h1>
        <p className="mb-4">{dict.notFoundText}</p>
      </div>
      <Button asChild variant="default">
        <Link href={`/${locale}`}>{dict.goHome}</Link>
      </Button>
    </div>
  )
}
